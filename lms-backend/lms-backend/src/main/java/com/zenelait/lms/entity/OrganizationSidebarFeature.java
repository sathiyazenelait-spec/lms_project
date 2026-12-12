package com.zenelait.lms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "organization_sidebar_features",
    uniqueConstraints = @UniqueConstraint(columnNames = {"organization_id", "role", "feature_key"})
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationSidebarFeature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "organization_id", nullable = false)
    private Long organizationId;

    @Column(nullable = false, length = 30)
    private String role; // ADMIN, TEACHER, STUDENT, PARENT

    @Column(name = "feature_key", nullable = false, length = 60)
    private String featureKey;

    @Column(nullable = false)
    @Builder.Default
    private boolean enabled = true;
}
