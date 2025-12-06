# Message Feed Zero Trust

Sistema de mensajería simple con autenticación JWT y arquitectura
zero-trust básica.\
Backend construido con **Spring Boot + Spring Security + JWT** y
frontend ligero en HTML/JS.

------------------------------------------------------------------------

## Características

-   Autenticación mediante **JWT** (login con usuario/contraseña).\
-   Creación y consulta de mensajes.\
-   CORS habilitado para desarrollo local.\
-   Arquitectura Zero-Trust básica: cada petición exige un JWT válido.

------------------------------------------------------------------------

## Estructura del proyecto (Backend)

    src/main/java/com/escuelaing/message
    │
    ├── controllers
    │   ├── AuthController.java
    │   └── MessageController.java
    │
    ├── security
    │   ├── JwtUtil.java
    │   ├── JwtAuthenticationFilter.java
    │   └── SecurityConfig.java
    │
    ├── service
    │   └── MessageService.java
    │
    ├── model
    │   ├── LoginRequest.java
    │   ├── LoginResponse.java
    │   ├── MessageRequest.java
    │   └── Message.java

------------------------------------------------------------------------

## Configuración

### `application.properties`

``` properties
server.port=8080

jwt.secret=your-secret-key-change-this-in-production-make-it-long-and-random
jwt.expiration=3600000

spring.application.name=message-feed-zerotrust

logging.level.com.zerotrust=DEBUG
logging.level.org.springframework.security=DEBUG
```

------------------------------------------------------------------------

## Cómo ejecutar el backend

1.  Instala Java 17 y Maven.

2.  Clona el repositorio:

    ``` bash
    git clone https://github.com/Sergi0tero/Taller5AYGO.git
    ```

3.  Ejecuta:

    ``` bash
    mvn spring-boot:run
    ```

4.  El backend quedará disponible en:

        http://localhost:8080

------------------------------------------------------------------------

## Flujo de autenticación

### 1. Login

POST → `/api/auth/login`

``` json
{
  "username": "test",
  "password": "1234"
}
```

Respuesta:

``` json
{
  "jwt": "eyJhbGciOiJIUzI1NiIsInR...",
  "username": "test"
}
```

### 2. Usar el JWT en cada request

    Authorization: Bearer <token>

Ejemplo fetch:

``` js
fetch("http://localhost:8080/api/messages", {
  method: "GET",
  headers: {
    "Authorization": "Bearer " + token
  }
})
```

------------------------------------------------------------------------

## Endpoints principales

### `POST /api/auth/login`

Devuelve un JWT válido.

### `POST /api/messages`

Crea un mensaje. Requiere token.

### `GET /api/messages`

Devuelve los últimos 10 mensajes.
