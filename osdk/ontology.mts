import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({ apiName: "validationDigest", packageName: "gov", typeHint: "string" });
export const sptExecutionMode = importSharedPropertyType({ apiName: "executionMode", packageName: "gov", typeHint: "string" });
export const sptEgressPermitted = importSharedPropertyType({ apiName: "egressPermitted", packageName: "gov", typeHint: "boolean" });
export const sptGovernanceStatus = importSharedPropertyType({ apiName: "governanceStatus", packageName: "gov", typeHint: "string" });

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: { displayName: "DomainGovernedArtifact", description: "Canonical governed artifact interface imported from west-manifest governance-core." },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objCardTransaction = defineObject({
  apiName: "CardTransaction",
  displayName: "Card Transaction",
  pluralDisplayName: "Card Transactions",
  description: "Card transaction intake record for settlement/chargeback processing. Holds only a tokenized cardRef; a raw PAN is never persisted (ADR-0093).",
  primaryKeyPropertyApiName: "transactionId", titlePropertyApiName: "transactionId", implementsInterfaces: interfaceMapping,
  properties: {
    transactionId: str(), jurisdictionIso3: str(), cardRef: str(), authorizedAmountMinor: int(), settlementAmountMinor: int(), settled: bool(), chargebackReleased: bool(), chargebackHeld: bool(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const objJurisdictionAssessment = defineObject({
  apiName: "JurisdictionAssessment", displayName: "Jurisdiction Assessment", pluralDisplayName: "Jurisdiction Assessments",
  description: "Per-transaction jurisdiction assessment against the G2 regulatory catalog with its evidence checklist.",
  primaryKeyPropertyApiName: "assessmentId", titlePropertyApiName: "assessmentId", implementsInterfaces: interfaceMapping,
  properties: {
    assessmentId: str(), transactionId: str(), jurisdictionIso3: str(), evidenceChecklist: str(), specBasisRef: str(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const objFraudScreening = defineObject({
  apiName: "FraudScreening", displayName: "Fraud Screening", pluralDisplayName: "Fraud Screenings",
  description: "Fraud screening verdict record. An unresolved verdict HARD-holds settlement and chargeback release.",
  primaryKeyPropertyApiName: "screeningId", titlePropertyApiName: "screeningId", implementsInterfaces: interfaceMapping,
  properties: {
    screeningId: str(), transactionId: str(), verdict: str(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const objSettlementBatch = defineObject({
  apiName: "SettlementBatch", displayName: "Settlement Batch", pluralDisplayName: "Settlement Batches",
  description: "Finalized settlement batch record. Finalizing is an actuation op and never auto-commits; settlement never exceeds the authorized amount.",
  primaryKeyPropertyApiName: "settlementNumber", titlePropertyApiName: "settlementNumber", implementsInterfaces: interfaceMapping,
  properties: {
    settlementNumber: str(), transactionId: str(), jurisdictionIso3: str(), amountMinor: int(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const objChargebackHold = defineObject({
  apiName: "ChargebackHold", displayName: "Chargeback Hold", pluralDisplayName: "Chargeback Holds",
  description: "Chargeback hold record. Releasing a hold is an actuation op and never auto-commits; double release is rejected.",
  primaryKeyPropertyApiName: "transactionId", titlePropertyApiName: "transactionId", implementsInterfaces: interfaceMapping,
  properties: {
    transactionId: str(), held: bool(), released: bool(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const objAuditLedgerEntry = defineObject({
  apiName: "AuditLedgerEntry", displayName: "Audit Ledger Entry", pluralDisplayName: "Audit Ledger Entries",
  description: "Hash-chained audit ledger entry (SHA-256 chain over the durable SQLite audit_ledger).",
  primaryKeyPropertyApiName: "ledgerEntryId", titlePropertyApiName: "ledgerEntryId", implementsInterfaces: interfaceMapping,
  properties: {
    ledgerEntryId: str(), action: str(), subject: str(), payloadDigest: str(), prevHash: str(), entryHash: str(),
    repositoryAnchorId: str(), canonicalTargetId: str(), ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest }, executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode }, egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted }, governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus }, createdAt: ts(), updatedAt: ts(),
  },
});

export const linkTransactionToAssessment = defineLink({
  apiName: "transactionToAssessment",
  one: { object: objCardTransaction, metadata: { apiName: "assessments", displayName: "assessments", pluralDisplayName: "assessments", visibility: "NORMAL" } },
  toMany: { object: objJurisdictionAssessment, metadata: { apiName: "transaction", displayName: "transaction", pluralDisplayName: "transaction", visibility: "NORMAL" } },
  manyForeignKeyProperty: "transactionId",
});

export const linkTransactionToFraudScreenings = defineLink({
  apiName: "transactionToFraudScreenings",
  one: { object: objCardTransaction, metadata: { apiName: "fraudScreenings", displayName: "fraudScreenings", pluralDisplayName: "fraudScreenings", visibility: "NORMAL" } },
  toMany: { object: objFraudScreening, metadata: { apiName: "transaction", displayName: "transaction", pluralDisplayName: "transaction", visibility: "NORMAL" } },
  manyForeignKeyProperty: "transactionId",
});

export const linkTransactionToSettlements = defineLink({
  apiName: "transactionToSettlements",
  one: { object: objCardTransaction, metadata: { apiName: "settlements", displayName: "settlements", pluralDisplayName: "settlements", visibility: "NORMAL" } },
  toMany: { object: objSettlementBatch, metadata: { apiName: "transaction", displayName: "transaction", pluralDisplayName: "transaction", visibility: "NORMAL" } },
  manyForeignKeyProperty: "transactionId",
});

export const linkTransactionToChargebackHold = defineLink({
  apiName: "transactionToChargebackHold",
  one: { object: objCardTransaction, metadata: { apiName: "chargebackHold", displayName: "chargebackHold", pluralDisplayName: "chargebackHold", visibility: "NORMAL" } },
  toMany: { object: objChargebackHold, metadata: { apiName: "transaction", displayName: "transaction", pluralDisplayName: "transaction", visibility: "NORMAL" } },
  manyForeignKeyProperty: "transactionId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "isic6619ToRepositoryAnchor",
  one: { object: extRepositoryAnchor as unknown as ObjectType, metadata: { apiName: "isic6619GovernedRecords", displayName: "isic6619GovernedRecords", pluralDisplayName: "isic6619GovernedRecords", visibility: "NORMAL" } },
  toMany: { object: objCardTransaction, metadata: { apiName: "repositoryAnchor", displayName: "repositoryAnchor", pluralDisplayName: "repositoryAnchor", visibility: "NORMAL" } },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "isic6619ToCanonicalParent",
  one: { object: extCanonicalParent as unknown as ObjectType, metadata: { apiName: "isic6619DomainItems", displayName: "isic6619DomainItems", pluralDisplayName: "isic6619DomainItems", visibility: "NORMAL" } },
  toMany: { object: objCardTransaction, metadata: { apiName: "canonicalDomain", displayName: "canonicalDomain", pluralDisplayName: "canonicalDomain", visibility: "NORMAL" } },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionIntakeTransaction = defineCreateObjectAction({
  objectType: objCardTransaction, apiName: "intake-transaction", displayName: "Intake Transaction",
  description: "Intake a card transaction for settlement/chargeback processing. Only a tokenized cardRef is stored.", status: "active",
  parameterConfiguration: { transactionId: reqStr(), jurisdictionIso3: reqStr(), cardRef: reqStr(), authorizedAmountMinor: reqInt(), settlementAmountMinor: reqInt(), settled: reqBool(), chargebackReleased: reqBool(), chargebackHeld: reqBool(), egressPermitted: reqBool(), executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]), validationDigest: reqStr(), governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]), createdAt: reqTs() },
});

export const actionAssessJurisdiction = defineCreateObjectAction({
  objectType: objJurisdictionAssessment, apiName: "assess-jurisdiction", displayName: "Assess Jurisdiction",
  description: "Assess a transaction jurisdiction against the G2 regulatory catalog. Unknown ISO3 codes fail closed.", status: "active",
  parameterConfiguration: { assessmentId: reqStr(), transactionId: reqStr(), jurisdictionIso3: reqStr(), evidenceChecklist: reqStr(), specBasisRef: reqStr(), egressPermitted: reqBool(), executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]), validationDigest: reqStr(), governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]), createdAt: reqTs() },
});

export const actionScreenFraud = defineCreateObjectAction({
  objectType: objFraudScreening, apiName: "screen-fraud", displayName: "Screen Fraud",
  description: "Record a fraud screening verdict (clear/unresolved). An unresolved verdict HARD-holds settlement and chargeback release.", status: "active",
  parameterConfiguration: { screeningId: reqStr(), transactionId: reqStr(), verdict: reqChoice(["clear", "unresolved"]), egressPermitted: reqBool(), executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]), validationDigest: reqStr(), governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]), createdAt: reqTs() },
});

export const actionFinalizeSettlement = defineCreateObjectAction({
  objectType: objSettlementBatch, apiName: "finalize-settlement", displayName: "Finalize Settlement",
  description: "ACTUATION: finalize a settlement batch. Settlement must not exceed the authorized amount; double settlement is rejected. Requires human approval.", status: "active",
  parameterConfiguration: { settlementNumber: reqStr(), transactionId: reqStr(), jurisdictionIso3: reqStr(), amountMinor: reqInt(), humanApprovalRef: reqStr(), egressPermitted: reqBool(), executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]), validationDigest: reqStr(), governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]), createdAt: reqTs() },
});

export const actionReleaseChargebackHold = defineCreateObjectAction({
  objectType: objChargebackHold, apiName: "release-chargeback-hold", displayName: "Release Chargeback Hold",
  description: "ACTUATION: release a chargeback hold. Double release is rejected fail-closed. Requires human approval.", status: "active",
  parameterConfiguration: { transactionId: reqStr(), held: reqBool(), released: reqBool(), humanApprovalRef: reqStr(), egressPermitted: reqBool(), executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]), validationDigest: reqStr(), governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]), createdAt: reqTs() },
});
