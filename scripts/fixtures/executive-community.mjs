// Invented community data shared by the director browser checks.
function mockAdmissionsCard(card, profile = {}) {
  return {
    nextAction: "Review the client profile",
    community: "San Pablo",
    owner: "Admissions team",
    priority: "standard",
    daysSinceUpdate: 0,
    plannedAdmissionDate: null,
    flags: { stale: false, unassigned: false, moveInOverdue: false },
    managementProfile: {
      dateOfBirth: "1984-05-12",
      referralSource: "County behavioral health",
      referringCounty: "Contra Costa County",
      payer: "Medi-Cal",
      responsiblePerson: "Self",
      conservedStatus: "Not conserved",
      documentStatus: "Reviewed",
      assessmentStatus: "Complete",
      assessmentSigned: true,
      assessmentDate: "2026-10-07",
      openRequirements: 0,
      blockingRequirements: 0,
      overview: ["Step-down behavioral health placement", "Medication support and community transition planning"],
      supportSnapshot: [{ label: "Mobility", value: "Independent" }],
      medications: ["Medication list reviewed"],
      medicationSource: "signed_assessment",
      ...profile
    },
    pipelineUrl: "https://pipeline.example/referral",
    ...card
  };
}

export const dashboardResponse = {
  facility: {
    facilityId: "337",
    communityName: "Alamo San Pablo",
    shortName: "San Pablo",
    city: "San Pablo",
    state: "CA"
  },
  dashboard: {
    version: "executive-director-community-dashboard-v1",
    status: "ready",
    generatedAt: "2026-10-08T20:33:00.000Z",
    reportingMonth: "2026-10",
    summary: {
      residents: 153,
      currentIncidents: 95,
      priorIncidents: 397,
      averageAge: 47.686,
      averageLengthOfStay: 549.51
    },
    census: [
      { month: "2025-11", census: 132 },
      { month: "2025-12", census: 133 },
      { month: "2026-01", census: 129 },
      { month: "2026-02", census: 131 },
      { month: "2026-03", census: 130 },
      { month: "2026-04", census: 129 },
      { month: "2026-05", census: 129 },
      { month: "2026-06", census: 140 },
      { month: "2026-07", census: 148 },
      { month: "2026-08", census: 145 },
      { month: "2026-09", census: 149 },
      { month: "2026-10", census: 153 }
    ],
    incidentTrend: [
      { month: "2025-11", count: 66 },
      { month: "2025-12", count: 71 },
      { month: "2026-01", count: 64 },
      { month: "2026-02", count: 79 },
      { month: "2026-03", count: 73 },
      { month: "2026-04", count: 82 },
      { month: "2026-05", count: 88 },
      { month: "2026-06", count: 76 },
      { month: "2026-07", count: 91 },
      { month: "2026-08", count: 84 },
      { month: "2026-09", count: 397 },
      { month: "2026-10", count: 95 }
    ],
    topIncidentCategories: [
      { label: "Medication Refusal", count: 28 },
      { label: "AWOL/Elopement", count: 20 },
      { label: "Other", count: 17 },
      { label: "Substance Use", count: 11 },
      { label: "Aggressive Behavior", count: 8 }
    ],
    incidentDetails: [
      { id: "incident-1", residentId: "r-1", residentName: "Maria Gomez", date: "2026-10-27", category: "Medication Refusal", location: "Residential — Unit B", injuryOccurred: false, policeCalled: false, response: "RN notified; medication education documented." },
      { id: "incident-2", residentId: "r-2", residentName: "James Carter", date: "2026-10-24", category: "Medication Refusal", location: "Residential — Unit A", injuryOccurred: false, policeCalled: false, response: "Scheduled medication offered again." },
      { id: "incident-3", residentId: "r-3", residentName: "Linda Park", date: "2026-10-21", category: "AWOL/Elopement", location: "Community grounds", injuryOccurred: false, policeCalled: true, response: "Search protocol completed and contacts notified." },
      { id: "incident-4", residentId: "r-4", residentName: "Robert Allen", date: "2026-10-18", category: "Medication Refusal", location: "Residential — Unit A", injuryOccurred: false, policeCalled: false, response: "Care plan reviewed with resident." },
      { id: "incident-5", residentId: "r-5", residentName: "Angela Ruiz", date: "2026-10-14", category: "Substance Use", location: "Residential — Unit B", injuryOccurred: false, policeCalled: false, response: "Clinical team notified and follow-up documented." },
      { id: "incident-6", residentId: "r-6", residentName: "Thomas Nguyen", date: "2026-10-09", category: "Other", location: "Dining room", injuryOccurred: true, policeCalled: false, response: "First aid provided; supervisor notified." },
      { id: "incident-september-1", residentId: "r-sep-1", residentName: "September Resident A", date: "2026-09-22", category: "Fall", location: "Dining room", injuryOccurred: false, policeCalled: false, response: "September follow-up recorded." },
      { id: "incident-september-2", residentId: "r-sep-2", residentName: "September Resident B", date: "2026-09-15", category: "Medication Refusal", location: "Residential — Unit B", injuryOccurred: false, policeCalled: false, response: "September medication review recorded." }
    ],
    residentMovements: [
      { id: "movement-1", residentId: "r-1", residentName: "Maria Gomez", date: "2026-10-28", action: "Move-in", type: "Admission", destination: "Community → San Pablo", note: null },
      { id: "movement-2", residentId: "r-2", residentName: "James Carter", date: "2026-10-24", action: "Move-out", type: "Discharge", destination: "San Pablo → Home", note: "Completed treatment" },
      { id: "movement-3", residentId: "r-3", residentName: "Linda Park", date: "2026-10-18", action: "Move-in", type: "Admission", destination: "Hospital → San Pablo", note: null },
      { id: "movement-4", residentId: "r-4", residentName: "Robert Allen", date: "2026-10-12", action: "Move-out", type: "Discharge", destination: "San Pablo → SNF", note: "Higher level of care" }
    ],
    medicationHistory: [
      { month: "2026-05", compliancePct: 92, scheduled: 10144, given: 9333, notGiven: 811 },
      { month: "2026-06", compliancePct: 93, scheduled: 10201, given: 9487, notGiven: 714 },
      { month: "2026-07", compliancePct: 94, scheduled: 10432, given: 9806, notGiven: 626 },
      { month: "2026-08", compliancePct: 95, scheduled: 10502, given: 9977, notGiven: 525 },
      { month: "2026-09", compliancePct: 94, scheduled: 10644, given: 10005, notGiven: 639 },
      { month: "2026-10", compliancePct: 96, scheduled: 10759, given: 10333, notGiven: 426 }
    ],
    medication: {
      month: "2026-10",
      compliancePct: 96,
      scheduled: 10759,
      given: 10333,
      notGiven: 426
    },
    medicationResidents: [
      { residentId: "r-1", residentName: "Maria Gomez", given7d: 12, given30d: 51, lastRecordedDate: "2026-10-27" },
      { residentId: "r-2", residentName: "James Carter", given7d: 8, given30d: 39, lastRecordedDate: "2026-10-26" }
    ],
    medicationExceptions: [
      { id: "mar-1", residentId: "r-1", residentName: "Maria Gomez", medication: "Metformin", dosage: "500 mg", date: "2026-10-27", outcome: "Not given", reason: "Out of stock", noteRecorded: true },
      { id: "mar-2", residentId: "r-2", residentName: "James Carter", medication: "Lisinopril", dosage: "10 mg", date: "2026-10-27", outcome: "Not given", reason: "Not available", noteRecorded: true },
      { id: "mar-3", residentId: "r-3", residentName: "Linda Park", medication: "Furosemide", dosage: "40 mg", date: "2026-10-26", outcome: "Not given", reason: "Resident out", noteRecorded: true },
      { id: "mar-4", residentId: "r-4", residentName: "Robert Allen", medication: "Potassium", dosage: "20 mEq", date: "2026-10-26", outcome: "Held", reason: "NPO", noteRecorded: true },
      { id: "mar-5", residentId: "r-5", residentName: "Angela Ruiz", medication: "Atorvastatin", dosage: "20 mg", date: "2026-10-25", outcome: "Not given", reason: "Medication not available", noteRecorded: true },
      { id: "mar-6", residentId: "r-6", residentName: "Thomas Nguyen", medication: "Sertraline", dosage: "50 mg", date: "2026-10-25", outcome: "Refused", reason: "Resident refused", noteRecorded: true },
      { id: "mar-7", residentId: "r-1", residentName: "Maria Gomez", medication: "Omeprazole", dosage: "20 mg", date: "2026-10-24", outcome: "Late", reason: "Held by provider", noteRecorded: false },
      { id: "mar-september-1", residentId: "r-sep-mar", residentName: "September Medication Resident", medication: "September medication", dosage: "10 mg", date: "2026-09-20", outcome: "Not given", reason: "September exception recorded", noteRecorded: true }
    ],
    medicationWatch: [
      { residentId: "r-1", residentName: "Maria Gomez", exceptions: 18 },
      { residentId: "r-2", residentName: "Robert Allen", exceptions: 15 },
      { residentId: "r-3", residentName: "Angela Ruiz", exceptions: 14 },
      { residentId: "r-4", residentName: "James Carter", exceptions: 13 },
      { residentId: "r-5", residentName: "Linda Park", exceptions: 10 }
    ],
    admissions: {
      status: "connected",
      generatedAt: "2026-10-08T20:33:00.000Z",
      asOfDate: "2026-10-08",
      community: {
        census: 153,
        censusChange: 4,
        operatingLimit: 175,
        occupancyPct: 87.4,
        monthToDate: { admissions: 3, discharges: 2, net: 1 },
        lastMonth: { admissions: 8, discharges: 7, net: 1 },
        recentWeeks: { admissions: 5, discharges: 4, net: 1 },
        activeReferrals: 10,
        inDecision: 4,
        needsAttention: 0,
        newReferrals7d: 2,
        newReferrals14d: 5,
        assessmentsThisWeek: 0,
        plannedMoveInsThisWeek: 1,
        completedMoveInsThisWeek: 0
      },
      cards: [
        mockAdmissionsCard({ referralId: 1, facilityId: "337", clientName: "Sean Bobier", status: "Awaiting admit", column: "decision", daysOpen: 9, plannedAdmissionDate: "2026-10-09" }),
        mockAdmissionsCard({ referralId: 2, facilityId: "337", clientName: "Ben Randolph", status: "Assessment scheduled", column: "in_progress", daysOpen: 4 }),
        mockAdmissionsCard({ referralId: 3, facilityId: "337", clientName: "Georgette Moore", status: "Assessment scheduled", column: "in_progress", daysOpen: 3 }),
        mockAdmissionsCard({ referralId: 4, facilityId: "337", clientName: "Jonah Wicker", status: "Clinical review", column: "in_progress", daysOpen: 2 }),
        mockAdmissionsCard({ referralId: 5, facilityId: "337", clientName: "Deanna Bell", status: "Accepted", column: "decision", daysOpen: 12 }, { assessmentSigned: false, assessmentStatus: "Awaiting signature", openRequirements: 1 }),
        mockAdmissionsCard({ referralId: 6, facilityId: "337", clientName: "Mario Manzaro", status: "Under review", column: "decision", daysOpen: 7 }),
        mockAdmissionsCard({ referralId: 7, facilityId: "337", clientName: "Iris Delgado", status: "Referral received", column: "received", daysOpen: 1 }),
        mockAdmissionsCard({ referralId: 8, facilityId: "337", clientName: "Malcolm Reed", status: "Document review", column: "in_progress", daysOpen: 5 }),
        mockAdmissionsCard({ referralId: 9, facilityId: "337", clientName: "Nakya Hobbs", status: "Awaiting admit", column: "decision", daysOpen: 8, plannedAdmissionDate: "2026-10-10" }),
        mockAdmissionsCard({ referralId: 10, facilityId: "337", clientName: "Carlos Vivanco", status: "Accepted", column: "decision", daysOpen: 6, plannedAdmissionDate: "2026-10-11" })
      ],
      recentReferrals: [],
      upcomingAssessments: [],
      plannedMoveIns: [
        { referralId: 1, facilityId: "337", clientName: "Sean Bobier", plannedAt: "2026-10-09T18:00:00.000Z", status: "Awaiting admit", readiness: "ready" }
      ]
    }
  }
};

