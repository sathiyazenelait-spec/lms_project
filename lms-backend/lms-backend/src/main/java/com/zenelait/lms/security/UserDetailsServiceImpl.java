package com.zenelait.lms.security;

import com.zenelait.lms.repository.AdminRepository;
import com.zenelait.lms.repository.ParentRepository;
import com.zenelait.lms.repository.StudentRepository;
import com.zenelait.lms.repository.TeacherRepository;
import com.zenelait.lms.repository.UltraSuperAdminRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Used ONLY by the JWT filter to reload the principal from the token.
 * Cached in "authUsers" (Redis / in-memory) to avoid 5-table DB lookups on every request.
 */
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {
	private final UltraSuperAdminRepository usaRepository;
    private final AdminRepository   adminRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository  parentRepository;

    @Override
    @Cacheable(value = "authUsers", key = "#email")
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
    	
    	var usa = usaRepository.findByEmail(email);
        if (usa.isPresent()) return usa.get();

        // Admin
        var admin = adminRepository.findByEmail(email);
        if (admin.isPresent()) return admin.get();

        // Student
        var student = studentRepository.findByEmail(email);
        if (student.isPresent()) return student.get();

        // Teacher
        var teacher = teacherRepository.findByEmail(email);
        if (teacher.isPresent()) return teacher.get();

        // Parent
        var parent = parentRepository.findByEmail(email);
        if (parent.isPresent()) return parent.get();

        throw new UsernameNotFoundException("No account found for email: " + email);
    }

    @CacheEvict(value = "authUsers", key = "#email")
    public void evictUserCache(String email) {
        // Triggered on profile/password/status updates
    }
}
