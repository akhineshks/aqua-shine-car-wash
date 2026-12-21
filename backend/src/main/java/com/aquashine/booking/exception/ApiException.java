package com.aquashine.booking.exception;

import org.springframework.http.HttpStatus;

/** An error with a message that is safe to show to the customer or admin. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
