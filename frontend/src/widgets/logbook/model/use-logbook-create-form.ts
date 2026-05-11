import { useRouter } from "next/navigation";

import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { climbingCenterQueries } from "@/entities/climbing-center";
import { useUploadLogbookVideo } from "@/features/logbook-video-upload";

import { formatDateParam } from "../lib/log-date";

interface UseLogbookCreateFormParams {
  selectedLogDate: Date;
}

export function useLogbookCreateForm({
  selectedLogDate,
}: UseLogbookCreateFormParams) {
  const router = useRouter();
  const uploadLogbookVideoMutation = useUploadLogbookVideo();
  const {
    data: climbingCenters = [],
    isError: isClimbingCenterError,
    isPending: isClimbingCenterPending,
  } = useQuery(climbingCenterQueries.list());
  const [selectedClimbingCenterId, setSelectedClimbingCenterId] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | undefined>();
  const isSubmitting = uploadLogbookVideoMutation.isPending;
  const hasSelectedClimbingCenter = selectedClimbingCenterId.length > 0;
  const canSubmit =
    hasSelectedClimbingCenter &&
    selectedVideo !== null &&
    !isClimbingCenterError &&
    !isSubmitting;
  const isClimbingCenterFieldDisabled =
    isSubmitting || isClimbingCenterPending || climbingCenters.length === 0;

  const handleClimbingCenterChange = (value: string) => {
    setSelectedClimbingCenterId(value);
    setFormError(undefined);
  };

  const handleVideoSelect = (file: File | null) => {
    setSelectedVideo(file);
    setFormError(undefined);
  };

  const handleVideoRemove = () => {
    setSelectedVideo(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || selectedVideo === null) {
      setFormError("암장과 영상을 선택해 주세요.");
      return;
    }

    const selectedDateParam = formatDateParam(selectedLogDate);

    setFormError(undefined);

    try {
      await uploadLogbookVideoMutation.mutateAsync({
        climbingCenterId: Number(selectedClimbingCenterId),
        climbingDate: selectedDateParam,
        file: selectedVideo,
      });
      router.push(`/logbook/${selectedDateParam}`);
    } catch {
      setFormError(
        "일지 저장에 실패했어요. 영상 형식과 네트워크 상태를 확인해 주세요.",
      );
    }
  };

  return {
    climbingCenterField: {
      centers: climbingCenters,
      disabled: isClimbingCenterFieldDisabled,
      isError: isClimbingCenterError,
      isPending: isClimbingCenterPending,
      onValueChange: handleClimbingCenterChange,
      value: selectedClimbingCenterId,
    },
    formError,
    submit: {
      canSubmit,
      isSubmitting,
      onSubmit: handleSubmit,
    },
    videoField: {
      disabled: isSubmitting,
      file: selectedVideo,
      onRemove: handleVideoRemove,
      onSelect: handleVideoSelect,
    },
  };
}
