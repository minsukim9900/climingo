package co.kr.climingo.domain.climbing.video.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.UserProblemClassificationRequest;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterRepository;
import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;
import co.kr.climingo.domain.climbing.history.entity.UserProblem;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.video.dto.request.CompleteVideoMultipartUploadRequest;
import co.kr.climingo.domain.climbing.video.dto.request.IssueVideoMultipartUploadRequest;
import co.kr.climingo.domain.climbing.video.dto.request.VideoUploadFileRequest;
import co.kr.climingo.domain.climbing.video.dto.response.IssueVideoMultipartUploadResponse;
import co.kr.climingo.domain.climbing.video.dto.response.MultipartUploadPartResponse;
import co.kr.climingo.domain.climbing.video.dto.response.UserProblemMultipartUploadResponse;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.s3.config.AwsProps;
import co.kr.climingo.s3.config.VideoProps;
import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3MultipartUploadPresignRequestFactory;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.CompletedMultipartUpload;
import software.amazon.awssdk.services.s3.model.CompletedPart;
import software.amazon.awssdk.services.s3.model.CompleteMultipartUploadRequest;
import software.amazon.awssdk.services.s3.model.CreateMultipartUploadRequest;
import software.amazon.awssdk.services.s3.model.CreateMultipartUploadResponse;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedUploadPartRequest;
import software.amazon.awssdk.services.s3.presigner.model.UploadPartPresignRequest;

import java.util.ArrayList;
import java.util.List;

import static co.kr.climingo.s3.util.VideoFileValidator.*;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class VideoUploadService {

    private static final long PART_SIZE_BYTES = 5L * 1024L * 1024L;

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final AwsProps awsProps;
    private final VideoProps videoProps;
    private final UserRepository userRepository;
    private final ClimbingCenterRepository climbingCenterRepository;
    private final UserProblemRepository userProblemRepository;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3MultipartUploadPresignRequestFactory multipartPresignRequestFactory;
    private final AiServerClient aiServerClient;

    public IssueVideoMultipartUploadResponse issueMultipartUploadUrls(
            Long userId,
            IssueVideoMultipartUploadRequest request
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        if (!climbingCenterRepository.existsById(request.climbingCenterId())) {
            throw new GlobalException(ErrorCode.CLIMBING_CENTER_NOT_FOUND);
        }

        List<UserProblemMultipartUploadResponse> responses = request.files()
                .stream()
                .map(file -> issueMultipartUploadUrl(user, request, file))
                .toList();

        return IssueVideoMultipartUploadResponse.of(
                PART_SIZE_BYTES,
                responses
        );
    }

    public void completeMultipartUpload(
            Long userId,
            CompleteVideoMultipartUploadRequest request
    ) {

        UserProblem userProblem = userProblemRepository.findByIdAndDeletedAtIsNull(request.userProblemId())
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_PROBLEM_NOT_FOUND));

        validateOwner(userProblem, userId);
        validatePendingUpload(userProblem);

        List<CompletedPart> completedParts = request.parts()
                .stream()
                .map(part -> CompletedPart.builder()
                        .partNumber(part.partNumber())
                        .eTag(part.etag())
                        .build())
                .toList();

        CompletedMultipartUpload completedMultipartUpload =
                CompletedMultipartUpload.builder()
                        .parts(completedParts)
                        .build();

        CompleteMultipartUploadRequest completeRequest =
                CompleteMultipartUploadRequest.builder()
                        .bucket(awsProps.bucket())
                        .key(userProblem.getVideoObjectKey())
                        .uploadId(request.uploadId())
                        .multipartUpload(completedMultipartUpload)
                        .build();

        s3Client.completeMultipartUpload(completeRequest);

        userProblem.completeUpload();

        requestClassificationAfterCommit(userProblem);
    }

    private UserProblemMultipartUploadResponse issueMultipartUploadUrl(
            User user,
            IssueVideoMultipartUploadRequest request,
            VideoUploadFileRequest file
    ) {

        validateContentType(file.contentType());
        validateFileSize(file.fileSize(), videoProps.maxFileSize());

        String fileExt = extractFileExt(file.fileName());

        String objectKey = objectKeyGenerator.generate(
                S3ObjectKeyPrefix.PROBLEM_SUBMISSION_VIDEO,
                user.getId(),
                fileExt
        );

        String publicUrl = cdnUrlGenerator.generate(objectKey);

        CreateMultipartUploadResponse multipartUploadResponse =
                createMultipartUpload(objectKey, file.contentType());

        UserProblem userProblem = UserProblem.createPendingUpload(
                user,
                request.climbingDate(),
                objectKey,
                publicUrl
        );

        UserProblem savedUserProblem = userProblemRepository.save(userProblem);

        int totalParts = calculateTotalParts(file.fileSize());

        List<MultipartUploadPartResponse> parts = createPartUploadUrls(
                objectKey,
                multipartUploadResponse.uploadId(),
                file.fileSize(),
                totalParts
        );

        return UserProblemMultipartUploadResponse.of(
                savedUserProblem.getId(),
                file.fileName(),
                multipartUploadResponse.uploadId(),
                objectKey,
                totalParts,
                ProblemStatus.PENDING_UPLOAD,
                parts
        );
    }

    private CreateMultipartUploadResponse createMultipartUpload(
            String objectKey,
            String contentType
    ) {
        CreateMultipartUploadRequest request = CreateMultipartUploadRequest.builder()
                .bucket(awsProps.bucket())
                .key(objectKey)
                .contentType(contentType)
                .build();

        return s3Client.createMultipartUpload(request);
    }

    private List<MultipartUploadPartResponse> createPartUploadUrls(
            String objectKey,
            String uploadId,
            long fileSize,
            int totalParts
    ) {
        List<MultipartUploadPartResponse> parts = new ArrayList<>();

        for (int partNumber = 1; partNumber <= totalParts; partNumber++) {
            long partSize = calculatePartSize(fileSize, partNumber, totalParts);

            UploadPartPresignRequest presignRequest =
                    multipartPresignRequestFactory.createUploadPartPresignRequest(
                            objectKey,
                            uploadId,
                            partNumber,
                            partSize
                    );

            PresignedUploadPartRequest presignedRequest =
                    s3Presigner.presignUploadPart(presignRequest);

            parts.add(MultipartUploadPartResponse.of(
                    partNumber,
                    presignedRequest.url().toString()
            ));
        }

        return parts;
    }

    private void requestClassificationAfterCommit(UserProblem userProblem) {
        Long userProblemId = userProblem.getId();
        String objectKey = userProblem.getVideoObjectKey();

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    aiServerClient.requestUserProblemClassification(
                            UserProblemClassificationRequest.of(
                                    userProblemId,
                                    objectKey
                            )
                    );
                } catch (Exception e) {
                    log.error(
                            "AI user problem classification request failed. userProblemId={}, objectKey={}",
                            userProblemId,
                            objectKey,
                            e
                    );
                }
            }
        });
    }

    private int calculateTotalParts(long fileSize) {
        return (int) Math.ceil((double) fileSize / PART_SIZE_BYTES);
    }

    private long calculatePartSize(
            long fileSize,
            int partNumber,
            int totalParts
    ) {
        if (partNumber < totalParts) {
            return PART_SIZE_BYTES;
        }

        long uploadedBeforeLastPart = PART_SIZE_BYTES * (totalParts - 1);
        return fileSize - uploadedBeforeLastPart;
    }

    private void validateOwner(UserProblem userProblem, Long userId) {
        if (!userProblem.getUser().getId().equals(userId)) {
            throw new GlobalException(ErrorCode.ACCESS_DENIED);
        }
    }

    private void validatePendingUpload(UserProblem userProblem) {
        if (userProblem.getStatus() != ProblemStatus.PENDING_UPLOAD) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }
    }
}