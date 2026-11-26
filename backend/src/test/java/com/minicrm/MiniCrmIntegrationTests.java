package com.minicrm;

import com.minicrm.dto.LeadRequest;
import com.minicrm.dto.LeadStatusUpdateRequest;
import com.minicrm.dto.LoginRequest;
import com.minicrm.dto.RegisterRequest;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.repository.LeadRepository;
import com.minicrm.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;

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
                "Demo requested for Q2"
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
                "Signed annual contract"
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
                "Follow up with technical proposal"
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
