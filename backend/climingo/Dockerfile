FROM eclipse-temurin:21-jre

ENV TZ=Asia/Seoul

WORKDIR /app

COPY build/libs/*.jar app.jar

COPY runtime/application.yml /config/application.yml

EXPOSE 8080

ENTRYPOINT ["java","-XX:MaxRAMPercentage=75.0","-jar","/app/app.jar"]