package com.zenelait.lms.repository;

import com.zenelait.lms.entity.OrganizationSidebarFeature;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationSidebarFeatureRepository extends JpaRepository<OrganizationSidebarFeature, Long> {
    List<OrganizationSidebarFeature> findByOrganizationId(Long organizationId);
    List<OrganizationSidebarFeature> findByOrganizationIdAndRoleIgnoreCase(Long organizationId, String role);
    Optional<OrganizationSidebarFeature> findByOrganizationIdAndRoleIgnoreCaseAndFeatureKey(
            Long organizationId, String role, String featureKey);
}
