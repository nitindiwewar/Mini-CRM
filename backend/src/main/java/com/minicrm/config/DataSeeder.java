package com.minicrm.config;

import com.minicrm.model.Lead;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.model.User;
import com.minicrm.repository.LeadRepository;
import com.minicrm.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Seeds a demo admin user and sample B2B leads when collections are empty.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            LeadRepository leadRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedDemoUser();
        seedDemoLeads();
    }

    private void seedDemoUser() {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = new User();
        admin.setFullName("Alex Morgan");
        admin.setEmail("admin@minicrm.io");
        admin.setPasswordHash(passwordEncoder.encode("Password123!"));
        admin.setRole("ADMIN");
        admin.setCreatedAt(Instant.now());
        userRepository.save(admin);
    }

    private void seedDemoLeads() {
        if (leadRepository.count() > 0) {
            return;
        }
        Instant now = Instant.now();
        LocalDate today = LocalDate.now();

        List<Lead> sampleLeads = List.of(
                createSample(
                        "Sarah Jenkins",
                        "sarah.jenkins@auroracloud.io",
                        "+1 (415) 891-3340",
                        "Aurora Cloud Systems",
                        LeadSource.WEBSITE,
                        LeadStatus.NEW,
                        today.plusDays(1),
                        "Requested enterprise pricing breakdown for 45 seats.",
                        now.minus(2, ChronoUnit.HOURS)
                ),
                createSample(
                        "Marcus Vance",
                        "m.vance@veridianlogistics.com",
                        "+1 (312) 440-7821",
                        "Veridian Logistics",
                        LeadSource.REFERRAL,
                        LeadStatus.CONTACTED,
                        today.plusDays(2),
                        "Introductory discovery call completed; sending integration checklist.",
                        now.minus(1, ChronoUnit.DAYS)
                ),
                createSample(
                        "Priya Nair",
                        "priya@finpulse.co",
                        "+1 (646) 772-1904",
                        "FinPulse Analytics",
                        LeadSource.EVENT,
                        LeadStatus.INTERESTED,
                        today,
                        "Met at SaaS Summit. Wants live technical walkthrough with CTO.",
                        now.minus(3, ChronoUnit.DAYS)
                ),
                createSample(
                        "Daniel Lindqvist",
                        "daniel@nordicgrid.se",
                        "+46 70 412 8890",
                        "NordicGrid Energy",
                        LeadSource.PARTNER,
                        LeadStatus.CONVERTED,
                        null,
                        "Signed annual Pro plan contract; handed over to onboarding team.",
                        now.minus(6, ChronoUnit.DAYS)
                ),
                createSample(
                        "Elena Rostova",
                        "elena.r@brightpathhealth.org",
                        "+1 (617) 530-9142",
                        "BrightPath Health",
                        LeadSource.SOCIAL_MEDIA,
                        LeadStatus.NEW,
                        today.plusDays(3),
                        "Downloaded CRM implementation playbook via LinkedIn campaign.",
                        now.minus(5, ChronoUnit.HOURS)
                ),
                createSample(
                        "Jordan Brooks",
                        "jbrooks@apexretailgroup.com",
                        "+1 (512) 608-4490",
                        "Apex Retail Group",
                        LeadSource.COLD_OUTREACH,
                        LeadStatus.CONTACTED,
                        today.plusDays(4),
                        "Replied positively to outbound sequence; follow up Thursday.",
                        now.minus(2, ChronoUnit.DAYS)
                ),
                createSample(
                        "Kenji Takahashi",
                        "k.takahashi@kuroda-mfg.jp",
                        "+81 3 5550 1982",
                        "Kuroda Manufacturing",
                        LeadSource.WEBSITE,
                        LeadStatus.CONVERTED,
                        null,
                        "Approved pilot rollout across 3 regional sales offices.",
                        now.minus(9, ChronoUnit.DAYS)
                ),
                createSample(
                        "Claire Bennett",
                        "cbennett@solarismedia.co.uk",
                        "+44 20 7946 0812",
                        "Solaris Media",
                        LeadSource.OTHER,
                        LeadStatus.LOST,
                        null,
                        "Paused CRM migration until Q3 due to budget freeze.",
                        now.minus(12, ChronoUnit.DAYS)
                )
        );

        leadRepository.saveAll(sampleLeads);
    }

    private Lead createSample(
            String fullName,
            String email,
            String phone,
            String companyName,
            LeadSource source,
            LeadStatus status,
            LocalDate followUpDate,
            String notes,
            Instant createdDate
    ) {
        Lead lead = new Lead();
        lead.setFullName(fullName);
        lead.setEmail(email);
        lead.setPhone(phone);
        lead.setCompanyName(companyName);
        lead.setLeadSource(source);
        lead.setLeadStatus(status);
        lead.setFollowUpDate(followUpDate);
        lead.setNotes(notes);
        lead.setCreatedDate(createdDate);
        lead.setUpdatedAt(createdDate);
        return lead;
    }
}
