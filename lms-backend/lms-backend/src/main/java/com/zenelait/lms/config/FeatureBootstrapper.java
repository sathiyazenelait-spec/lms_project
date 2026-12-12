package com.zenelait.lms.config;

import com.zenelait.lms.entity.Feature;
import com.zenelait.lms.entity.Organization;
import com.zenelait.lms.entity.SubscriptionPackage;
import com.zenelait.lms.repository.FeatureRepository;
import com.zenelait.lms.repository.OrganizationRepository;
import com.zenelait.lms.repository.SubscriptionPackageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class FeatureBootstrapper {

    private final FeatureRepository featureRepository;
    private final OrganizationRepository organizationRepository;
    private final SubscriptionPackageRepository subscriptionPackageRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void bootstrapFeatures() {
        log.info("Bootstrapping default features...");

        List<Feature> defaults = List.of(
            Feature.builder()
                .name("Parent Wallet")
                .featureKey("PARENT_WALLET")
                .description("Enables wallet balance recharge and fee payments for parents.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Meetings & Live Classes")
                .featureKey("MEETINGS")
                .description("Enables scheduling and conducting live interactive video meetings and classes.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Teacher Performance & Reviews")
                .featureKey("TEACHER_REVIEWS")
                .description("Enables students to review teachers and admins to track performance ratings.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Certificates")
                .featureKey("CERTIFICATES")
                .description("Enables generation, issuance and management of certificates for achievements.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Course Forums")
                .featureKey("FORUMS")
                .description("Enables discussion forums for students and teachers within courses.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Schedules & Timetable")
                .featureKey("TIMETABLE")
                .description("Enables visual schedules, batch slot management and calendars.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Fees & Payments")
                .featureKey("FEES")
                .description("Enables fee installment management and online payment portals.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Announcements")
                .featureKey("ANNOUNCEMENTS")
                .description("Enables system-wide and class-specific announcements and alerts.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Attendance Tracking")
                .featureKey("ATTENDANCE")
                .description("Enables tracking class attendance records for students.")
                .active(true)
                .build(),
            Feature.builder()
                .name("Tasks & Assignments")
                .featureKey("ASSIGNMENTS")
                .description("Enables creation, submission and grading of assignments.")
                .active(true)
                .build()
        );

        for (Feature f : defaults) {
            if (!featureRepository.existsByFeatureKey(f.getFeatureKey())) {
                Feature saved = featureRepository.save(f);
                log.info("Created default feature: {}", f.getFeatureKey());
                
                // Assign to all existing organizations by default
                for (Organization org : organizationRepository.findAll()) {
                    org.getFeatures().add(saved);
                    organizationRepository.save(org);
                    log.info("Assigned feature {} to organization {}", saved.getFeatureKey(), org.getName());
                }
            }
        }

        bootstrapPackages();
        bootstrapOrganizationCredentials();
    }

    private void bootstrapOrganizationCredentials() {
        for (Organization org : organizationRepository.findAll()) {
            if (org.getOrgPassword() == null || org.getOrgPassword().isBlank()) {
                org.setOrgPassword(passwordEncoder.encode("org123"));
                organizationRepository.save(org);
                log.info("Initialized default org credentials for {} ({})", org.getName(), org.getOrgCode());
            }
        }
    }

    private void bootstrapPackages() {
        List<SubscriptionPackage> defaultPackages = List.of(
            SubscriptionPackage.builder()
                .name("Standard")
                .description("Essential LMS for growing academies — courses, attendance, exams & parent portal.")
                .price(999.0)
                .packageType("MONTHLY")
                .durationDays(30)
                .active(true)
                .build(),
            SubscriptionPackage.builder()
                .name("Midiet")
                .description("Mid-tier institutional suite — includes live classes, parent wallet, Razorpay fees & analytics.")
                .price(1499.0)
                .packageType("MONTHLY")
                .durationDays(30)
                .active(true)
                .build(),
            SubscriptionPackage.builder()
                .name("Premium")
                .description("Full enterprise access with AI assistant, custom certificates, priority support & unlimited batches.")
                .price(2499.0)
                .packageType("MONTHLY")
                .durationDays(30)
                .active(true)
                .build(),
            SubscriptionPackage.builder()
                .name("Customizable Package")
                .description("Tailored enterprise plan with custom modules, branding, dedicated cloud & SLA.")
                .price(4999.0)
                .packageType("YEARLY")
                .durationDays(365)
                .active(true)
                .build()
        );

        List<SubscriptionPackage> existing = subscriptionPackageRepository.findAll();
        for (SubscriptionPackage pkg : defaultPackages) {
            boolean exists = existing.stream()
                    .anyMatch(p -> p.getName() != null && p.getName().equalsIgnoreCase(pkg.getName()));
            if (!exists) {
                subscriptionPackageRepository.save(pkg);
                log.info("Created default subscription package: {}", pkg.getName());
            }
        }
    }
}
