package com.zenelait.lms.controller;

import com.zenelait.lms.dto.response.ApiResponse;
import com.zenelait.lms.entity.ContactMsg;
import com.zenelait.lms.entity.Department;
import com.zenelait.lms.entity.Organization;
import com.zenelait.lms.repository.ContactMessageRepository;
import com.zenelait.lms.repository.OrganizationRepository;
import com.zenelait.lms.service.admin.DepartmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PublicController {

    private final DepartmentService        departmentService;
    private final ContactMessageRepository contactMessageRepository;
    private final OrganizationRepository orgRepo;
    private final com.zenelait.lms.service.ultrasuperadmin.UltraSuperAdminService usaService;
    private final com.zenelait.lms.repository.UltraSuperAdminRepository ultraSuperAdminRepository;
    private final com.zenelait.lms.service.demo.DemoService demoService;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getActiveDepartments() {
        return ResponseEntity.ok(
                ApiResponse.ok("Active departments", departmentService.getActiveDepartments()));
    }
    
    @GetMapping("/organizations")
    public ResponseEntity<ApiResponse<List<Organization>>> getActiveOrganizations(){
    	return ResponseEntity.ok(ApiResponse.ok("Active organizations", usaService.getActiveOrganizations()));
    }

    @GetMapping("/organizations/{id}/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getOrgDepartmentsPublic(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.ok("Organization departments", departmentService.getOrgDepartments(id)));
    }

    @GetMapping("/organizations/{id}/features")
    public ResponseEntity<ApiResponse<java.util.Set<com.zenelait.lms.entity.Feature>>> getOrganizationFeatures(
            @PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Organization features", usaService.getOrganizationFeatures(id)));
        } catch (com.zenelait.lms.exception.ResourceNotFoundException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Organization not found"));
        }
    }

    @GetMapping("/organizations/{id}/sidebar-features")
    public ResponseEntity<ApiResponse<List<com.zenelait.lms.entity.OrganizationSidebarFeature>>> getOrgSidebarFeaturesPublic(
            @PathVariable Long id,
            @RequestParam(required = false) String role) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Organization sidebar features",
                usaService.getOrganizationSidebarFeatures(id, role)));
    }

    @PostMapping("/organization/verify")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOrganizationCredentials(
            @RequestBody Map<String, String> body) {
        String identifier = body.getOrDefault("identifier", body.getOrDefault("email", "")).trim();
        String password   = body.getOrDefault("password", "").trim();
        if (identifier.isEmpty() || password.isEmpty()) {
            return bad("Organization ID/Email and password are required.");
        }
        Organization org = orgRepo.findByOrgCodeIgnoreCase(identifier)
                .or(() -> orgRepo.findByEmailIgnoreCase(identifier))
                .orElse(null);
        if (org == null) {
            return bad("No organization found for this Organization Code or Email.");
        }
        if (!org.isActive()) {
            return bad("This organization is currently inactive. Contact platform support.");
        }
        if (org.getOrgPassword() == null || !passwordEncoder.matches(password, org.getOrgPassword())) {
            return bad("Invalid organization password.");
        }
        Map<String, Object> data = new java.util.LinkedHashMap<>();
        data.put("id", org.getId());
        data.put("orgCode", org.getOrgCode());
        data.put("name", org.getName());
        data.put("email", org.getEmail());
        data.put("city", org.getCity());
        return ResponseEntity.ok(ApiResponse.ok("Organization verified", data));
    }
    

    /**
     * POST /api/public/contact
     * Submits a contact form message — no auth required.
     */
    @PostMapping("/contact")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitContact(
            @RequestBody Map<String, Object> body) {

        String name    = trim(body, "name");
        String email   = trim(body, "email");
        String phone   = trim(body, "phone");
        String subject = trim(body, "subject");
        String message = trim(body, "message");

        if (name.isBlank())         return bad("Name is required.");
        if (email.isBlank())        return bad("Email address is required.");
        if (!email.contains("@"))   return bad("Please enter a valid email address.");
        if (phone.isBlank())        return bad("Phone number is required.");

        Long organizationId = null;
        if (body.containsKey("organizationId") && body.get("organizationId") != null) {
            Object rawOrgId = body.get("organizationId");
            if (rawOrgId instanceof Number) {
                organizationId = ((Number) rawOrgId).longValue();
            } else {
                String strOrgId = rawOrgId.toString().trim();
                if (!strOrgId.isEmpty()) {
                    try {
                        if (strOrgId.contains(".")) {
                            organizationId = Double.valueOf(strOrgId).longValue();
                        } else {
                            organizationId = Long.valueOf(strOrgId);
                        }
                    } catch (NumberFormatException ignored) {}
                }
            }
        }

        boolean isForUltraSuperAdmin = false;
        if (body.containsKey("isForUltraSuperAdmin") && body.get("isForUltraSuperAdmin") != null) {
            isForUltraSuperAdmin = Boolean.parseBoolean(body.get("isForUltraSuperAdmin").toString());
        }

        ContactMsg msg = ContactMsg.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .subject(subject.isBlank() ? "General Enquiry" : subject)
                .message(message)
                .organizationId(organizationId)
                .isForUltraSuperAdmin(isForUltraSuperAdmin)
                .status(ContactMsg.MessageStatus.NEW)
                .build();

        contactMessageRepository.save(msg);

        Map<String, Object> responseData = new java.util.HashMap<>();
        responseData.put("id", msg.getId());
        responseData.put("receivedAt", msg.getReceivedAt().toString());
        
        if (isForUltraSuperAdmin) {
            String usaPhone = ultraSuperAdminRepository.findAll().stream()
                    .filter(com.zenelait.lms.entity.UltraSuperAdmin::isActive)
                    .findFirst()
                    .map(com.zenelait.lms.entity.UltraSuperAdmin::getPhone)
                    .orElse("+91 98765 43210");
            responseData.put("ultraSuperAdminPhone", usaPhone);
        }

        return ResponseEntity.ok(ApiResponse.ok("Message received", responseData));
    }

    @PostMapping("/demo")
    public ResponseEntity<ApiResponse<Organization>> startDemo(
            @jakarta.validation.Valid @RequestBody com.zenelait.lms.dto.request.DemoRegisterRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Demo organization created successfully. You have 3 days free trial.",
                demoService.createDemo(req)));
    }

    private String trim(Map<String, Object> body, String key) {
        return body.containsKey(key) && body.get(key) != null
                ? body.get(key).toString().trim() : "";
    }

    private ResponseEntity<ApiResponse<Map<String, Object>>> bad(String error) {
        return ResponseEntity.badRequest().body(ApiResponse.error(error));
    }
}
