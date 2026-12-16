package com.bizos.core.identity.infrastructure.mail;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Year;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class EmailTemplateService {

    private static final Pattern PLACEHOLDER =
            Pattern.compile("\\{\\{([a-zA-Z]+)}}");

    public String renderVerificationEmail(
            String fullName,
            String verificationUrl,
            long expirationHours
    ) {
        return render(
                "verify-email.html",
                Map.of(
                        "fullName", fullName,
                        "verificationUrl", verificationUrl,
                        "expirationHours",
                        String.valueOf(expirationHours),
                        "year",
                        String.valueOf(
                                Year.now(ZoneOffset.UTC).getValue()
                        )
                )
        );
    }

    public String renderPasswordResetEmail(
            String fullName,
            String resetUrl,
            long expirationMinutes
    ) {
        return render(
                "reset-password.html",
                Map.of(
                        "fullName", fullName,
                        "resetUrl", resetUrl,
                        "expirationMinutes",
                        String.valueOf(expirationMinutes),
                        "year",
                        String.valueOf(
                                Year.now(ZoneOffset.UTC).getValue()
                        )
                )
        );
    }

    private String render(
            String templateName,
            Map<String, String> variables
    ) {
        try {
            ClassPathResource resource = new ClassPathResource(
                    "templates/email/" + templateName
            );

            String template = resource.getContentAsString(
                    StandardCharsets.UTF_8
            );

            Matcher matcher = PLACEHOLDER.matcher(template);
            StringBuilder result = new StringBuilder();

            while (matcher.find()) {
                String key = matcher.group(1);
                String value = variables.get(key);

                if (value == null) {
                    throw new IllegalStateException(
                            "Missing template variable: " + key
                    );
                }

                matcher.appendReplacement(
                        result,
                        Matcher.quoteReplacement(
                                HtmlUtils.htmlEscape(value)
                        )
                );
            }

            matcher.appendTail(result);

            return result.toString();

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to load email template",
                    exception
            );
        }
    }
}