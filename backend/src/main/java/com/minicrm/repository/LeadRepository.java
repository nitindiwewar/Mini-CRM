package com.minicrm.repository;

import com.minicrm.model.Lead;
import com.minicrm.model.LeadStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

/**
 * Spring Data MongoDB repository for {@link Lead} documents.
 */
public interface LeadRepository extends MongoRepository<Lead, String> {

    long countByLeadStatus(LeadStatus leadStatus);

    boolean existsByEmailIgnoreCase(String email);
}
