package com.minicrm.dto;

import java.time.Instant;
import java.util.Map;

/**
 * Standardized JSON error payload returned by the global exception handler.
 */
public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
}
