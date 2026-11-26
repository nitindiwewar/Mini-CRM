package com.minicrm;

import com.minicrm.dto.AdminCreateUserRequest;
import com.minicrm.dto.AdminUpdateUserRequest;
import com.minicrm.dto.BulkLeadUpdateRequest;
import com.minicrm.dto.LeadAssignmentRequest;
import com.minicrm.dto.LeadRequest;
import com.minicrm.dto.LeadStatusUpdateRequest;
import com.minicrm.dto.LoginRequest;
import com.minicrm.dto.RegisterRequest;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.model.User;
import com.minicrm.repository.LeadRepository;
import com.minicrm.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MiniCrmIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void cleanDatabase() {
        leadRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void unauthenticatedRequestsToLeadsReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/leads"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));
    }

    @Test
    void registerLoginAndDuplicateEmailHandledCorrectly() throws Exception {
        RegisterRequest register = new RegisterRequest("Taylor Reed", "taylor@acme.io", "SecurePass123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email", is("taylor@acme.io")));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isConflict());

        LoginRequest badLogin = new LoginRequest("taylor@acme.io", "WrongPassword");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badLogin)))
                .andExpect(status().isUnauthorized());

        LoginRequest validLogin = new LoginRequest("taylor@acme.io", "SecurePass123");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validLogin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("token")
                .asString();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Taylor Reed")));
    }

    @Test
    void fullLeadCrudSearchFilterStatsAndValidationWorkflow() throws Exception {
        String token = registerAndGetToken();

        LeadRequest invalidRequest = new LeadRequest(
                "",
                "not-an-email",
                "12",
                "",
                LeadSource.WEBSITE,
                LeadStatus.NEW,
                null,
                null,
                null
        );

        mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fullName").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.email").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.phone").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.companyName").isNotEmpty());

        LeadRequest firstLead = new LeadRequest(
                "Alicia Chen",
                "alicia@novatech.io",
                "+1 415 555 0199",
                "NovaTech Labs",
                LeadSource.WEBSITE,
                LeadStatus.NEW,
                LocalDate.now().plusDays(2),
                "Demo requested for Q2",
                null
        );

        MvcResult createResult = mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(firstLead)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName", is("Alicia Chen")))
                .andExpect(jsonPath("$.leadStatus", is("NEW")))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String leadId = createdJson.get("id").asString();

        LeadRequest secondLead = new LeadRequest(
                "Carlos Ruiz",
                "carlos@solstice.dev",
                "+1 312 555 0144",
                "Solstice Dev",
                LeadSource.REFERRAL,
                LeadStatus.CONVERTED,
                null,
                "Signed annual contract",
                null
        );

        mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(secondLead)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/leads/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLeads", is(2)))
                .andExpect(jsonPath("$.newLeads", is(1)))
                .andExpect(jsonPath("$.convertedLeads", is(1)));

        mockMvc.perform(get("/api/leads")
                        .param("search", "NovaTech")
                        .param("status", "NEW")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].email", is("alicia@novatech.io")));

        LeadStatusUpdateRequest statusPatch = new LeadStatusUpdateRequest(LeadStatus.CONTACTED);
        mockMvc.perform(patch("/api/leads/{id}/status", leadId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusPatch)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leadStatus", is("CONTACTED")));

        LeadRequest updateRequest = new LeadRequest(
                "Alicia Chen-Wu",
                "alicia@novatech.io",
                "+1 415 555 0199",
                "NovaTech Enterprise",
                LeadSource.PARTNER,
                LeadStatus.INTERESTED,
                LocalDate.now().plusDays(5),
                "Follow up with technical proposal",
                null
        );

        mockMvc.perform(put("/api/leads/{id}", leadId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Alicia Chen-Wu")))
                .andExpect(jsonPath("$.companyName", is("NovaTech Enterprise")))
                .andExpect(jsonPath("$.leadStatus", is("INTERESTED")));

        mockMvc.perform(delete("/api/leads/{id}", leadId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/leads/{id}", leadId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void nonAdminIsForbiddenFromAdminEndpoints() throws Exception {
        String userToken = registerAndGetToken();

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)));

        // Standard user can create & edit leads, but CANNOT assign or update lead owners
        User assignee = userRepository.findByEmailIgnoreCase("qa@minicrm.io").orElseThrow();
        LeadRequest assignAttemptOnCreate = new LeadRequest(
                "Sam Rivera",
                "sam@horizon.io",
                "+1 415 555 0112",
                "Horizon Inc",
                LeadSource.REFERRAL,
                LeadStatus.NEW,
                null,
                "Initial inquiry",
                assignee.getId()
        );
        mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(assignAttemptOnCreate)))
                .andExpect(status().isForbidden());

        LeadRequest leadReq = new LeadRequest(
                "Sam Rivera",
                "sam@horizon.io",
                "+1 415 555 0112",
                "Horizon Inc",
                LeadSource.REFERRAL,
                LeadStatus.NEW,
                null,
                "Initial inquiry",
                null
        );
        MvcResult leadRes = mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(leadReq)))
                .andExpect(status().isCreated())
                .andReturn();
        String leadId = objectMapper.readTree(leadRes.getResponse().getContentAsString())
                .get("id")
                .asString();

        mockMvc.perform(patch("/api/leads/{id}/assign", leadId)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LeadAssignmentRequest(assignee.getId()))))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanManageUsersAssignLeadsAndBulkAdjustLeads() throws Exception {
        User admin = new User();
        admin.setFullName("Super Admin");
        admin.setEmail("superadmin@minicrm.io");
        admin.setPasswordHash(passwordEncoder.encode("Password123!"));
        admin.setRole("ADMIN");
        admin.setActive(true);
        admin.setCreatedAt(Instant.now());
        admin = userRepository.save(admin);

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("superadmin@minicrm.io", "Password123!")
                        )))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("token")
                .asString();

        AdminCreateUserRequest createRep = new AdminCreateUserRequest(
                "Jordan Rep",
                "jordan@minicrm.io",
                "RepPass123!",
                "USER",
                true
        );

        MvcResult repCreateResult = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRep)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email", is("jordan@minicrm.io")))
                .andExpect(jsonPath("$.role", is("USER")))
                .andReturn();

        String repId = objectMapper.readTree(repCreateResult.getResponse().getContentAsString())
                .get("id")
                .asString();

        // Admin cannot deactivate or demote themselves
        mockMvc.perform(put("/api/admin/users/{id}", admin.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new AdminUpdateUserRequest("Super Admin", "superadmin@minicrm.io", "USER", true, null)
                        )))
                .andExpect(status().isBadRequest());

        // Create lead and assign to Jordan Rep
        LeadRequest leadReq = new LeadRequest(
                "Elena Morales",
                "elena@northstar.co",
                "+1 415 555 0177",
                "Northstar Co",
                LeadSource.WEBSITE,
                LeadStatus.NEW,
                LocalDate.now().plusDays(1),
                "Needs pricing quote",
                null
        );
        MvcResult leadResult = mockMvc.perform(post("/api/leads")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(leadReq)))
                .andExpect(status().isCreated())
                .andReturn();

        String leadId = objectMapper.readTree(leadResult.getResponse().getContentAsString())
                .get("id")
                .asString();

        mockMvc.perform(patch("/api/leads/{id}/assign", leadId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LeadAssignmentRequest(repId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assignedToUserId", is(repId)))
                .andExpect(jsonPath("$.assignedToName", is("Jordan Rep")));

        // Bulk update lead status
        BulkLeadUpdateRequest bulkReq = new BulkLeadUpdateRequest(
                List.of(leadId),
                true,
                LeadStatus.CONTACTED,
                false,
                null
        );
        mockMvc.perform(patch("/api/admin/leads/bulk-update")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bulkReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.updatedCount", is(1)));

        // Admin adjusts rep role & deactivates rep -> rep can no longer login
        mockMvc.perform(put("/api/admin/users/{id}", repId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new AdminUpdateUserRequest("Jordan Rep Updated", "jordan@minicrm.io", "ADMIN", false, null)
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Jordan Rep Updated")))
                .andExpect(jsonPath("$.active", is(false)))
                .andExpect(jsonPath("$.assignedLeadCount", is(1)));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("jordan@minicrm.io", "RepPass123!")
                        )))
                .andExpect(status().isForbidden());

        // Deleting rep automatically unassigns their lead
        mockMvc.perform(delete("/api/admin/users/{id}", repId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/leads/{id}", leadId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leadStatus", is("CONTACTED")))
                .andExpect(jsonPath("$.assignedToUserId").doesNotExist());
    }

    private String registerAndGetToken() throws Exception {
        RegisterRequest register = new RegisterRequest("QA Admin", "qa@minicrm.io", "Password123!");
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("token")
                .asString();
    }
}
