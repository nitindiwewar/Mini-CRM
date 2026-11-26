package com.minicrm.repository;

import com.minicrm.model.Lead;
import com.minicrm.model.LeadStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

/**
 * Spring Data MongoDB repository for {@link Lead} documents.
 */
public interface LeadRepository extends MongoRepository<Lead, String> {

    long countByLeadStatus(LeadStatus leadStatus);

    long countByAssignedToUserId(String assignedToUserId);

    List<Lead> findByAssignedToUserId(String assignedToUserId);

    boolean existsByEmailIgnoreCase(String email);
}
