FROM eclipse-temurin:21-jdk-jammy
WORKDIR /app

# Copy maven wrapper and pom
COPY mvnw mvnw
COPY .mvn .mvn
COPY pom.xml pom.xml

# Copy source and build
COPY src src
RUN chmod +x mvnw && ./mvnw -DskipTests package -q

COPY target/*.jar app.jar
EXPOSE 8080
CMD ["java","-jar","/app/app.jar"]
