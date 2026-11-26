package com.minicrm.exception;

/**
 * Thrown when a client request violates a business rule or validation constraint.
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
