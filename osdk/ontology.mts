import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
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
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-cloud-itonami-isic-6619 under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objTransactionRecord = defineObject({
  apiName: "TransactionRecord",
  displayName: "Transaction Record",
  pluralDisplayName: "Transaction Records",
  description: "An individual card transaction flowing through the processing pipeline from intake to settlement.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    cardNumberHash: str(),
    amountMinor: int(),
    currencyCode: str(),
    merchantCategoryCode: str(),
    intakeTimestamp: ts(),
    settlementStatus: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objJurisdictionAssessment = defineObject({
  apiName: "JurisdictionAssessment",
  displayName: "Jurisdiction Assessment",
  pluralDisplayName: "Jurisdiction Assessments",
  description: "Regulatory jurisdiction determination for a transaction based on merchant location, cardholder residence, and applicable financial regulations.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    merchantCountryCode: str(),
    cardholderCountryCode: str(),
    applicableRegulation: str(),
    complianceScore: dbl(),
    assessmentTimestamp: ts(),
    isCrossBorder: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFraudScreeningResult = defineObject({
  apiName: "FraudScreeningResult",
  displayName: "Fraud Screening Result",
  pluralDisplayName: "Fraud Screening Results",
  description: "Outcome of the fraud detection pipeline for a given transaction, including risk score and disposition.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    riskScore: dbl(),
    screeningModelVersion: str(),
    disposition: str(),
    screeningTimestamp: ts(),
    isEscalatedToHuman: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSettlementBatch = defineObject({
  apiName: "SettlementBatch",
  displayName: "Settlement Batch",
  pluralDisplayName: "Settlement Batchs",
  description: "A batch of transactions grouped for settlement finalization with the card networks.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    batchSequenceNumber: int(),
    totalAmountMinor: int(),
    settlementDate: ts(),
    networkCode: str(),
    isFinalized: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objChargebackHold = defineObject({
  apiName: "ChargebackHold",
  displayName: "Chargeback Hold",
  pluralDisplayName: "Chargeback Holds",
  description: "A hold placed on settled funds pending chargeback resolution or release.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    chargebackAmountMinor: int(),
    reasonCode: str(),
    holdTimestamp: ts(),
    releaseDeadline: ts(),
    isReleased: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objProcessingActor = defineObject({
  apiName: "ProcessingActor",
  displayName: "Processing Actor",
  pluralDisplayName: "Processing Actors",
  description: "A deployed instance of the card-processing actor responsible for executing the StateGraph pipeline.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    actorName: str(),
    graphVersion: str(),
    isOnline: bool(),
    lastHeartbeat: ts(),
    supervisionLevel: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkTransactionHasJurisdictionAssessment = defineLink({
  apiName: "transactionHasJurisdictionAssessment",
  one: {
    object: objTransactionRecord,
    metadata: {
      apiName: "jurisdictionAssessments",
      displayName: "jurisdictionAssessments",
      pluralDisplayName: "jurisdictionAssessments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objJurisdictionAssessment,
    metadata: {
      apiName: "transactionRecords",
      displayName: "transactionRecords",
      pluralDisplayName: "transactionRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkTransactionHasFraudScreeningResult = defineLink({
  apiName: "transactionHasFraudScreeningResult",
  one: {
    object: objTransactionRecord,
    metadata: {
      apiName: "fraudScreeningResults",
      displayName: "fraudScreeningResults",
      pluralDisplayName: "fraudScreeningResults",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFraudScreeningResult,
    metadata: {
      apiName: "transactionRecords",
      displayName: "transactionRecords",
      pluralDisplayName: "transactionRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkSettlementBatchContainsTransaction = defineLink({
  apiName: "settlementBatchContainsTransaction",
  one: {
    object: objSettlementBatch,
    metadata: {
      apiName: "transactions",
      displayName: "transactions",
      pluralDisplayName: "transactions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTransactionRecord,
    metadata: {
      apiName: "settlementBatches",
      displayName: "settlementBatches",
      pluralDisplayName: "settlementBatches",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkChargebackHoldAppliesToTransaction = defineLink({
  apiName: "chargebackHoldAppliesToTransaction",
  one: {
    object: objChargebackHold,
    metadata: {
      apiName: "transactions",
      displayName: "transactions",
      pluralDisplayName: "transactions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTransactionRecord,
    metadata: {
      apiName: "chargebackHolds",
      displayName: "chargebackHolds",
      pluralDisplayName: "chargebackHolds",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProcessingActorExecutesSettlementBatch = defineLink({
  apiName: "processingActorExecutesSettlementBatch",
  one: {
    object: objProcessingActor,
    metadata: {
      apiName: "settlementBatches",
      displayName: "settlementBatches",
      pluralDisplayName: "settlementBatches",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSettlementBatch,
    metadata: {
      apiName: "processingActors",
      displayName: "processingActors",
      pluralDisplayName: "processingActors",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionIntakeTransaction = defineCreateObjectAction({
  objectType: objTransactionRecord,
  apiName: "intake-transaction",
  displayName: "Intake Transaction",
  description: "Create a new transaction record from an incoming card authorization request.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    cardNumberHash: reqStr(),
    amountMinor: reqInt(),
    currencyCode: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRunJurisdictionAssessment = defineCreateObjectAction({
  objectType: objJurisdictionAssessment,
  apiName: "run-jurisdiction-assessment",
  displayName: "Run Jurisdiction Assessment",
  description: "Evaluate and record the applicable regulatory jurisdiction for a transaction.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    merchantCountryCode: reqStr(),
    cardholderCountryCode: reqStr(),
    applicableRegulation: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteFraudScreening = defineCreateObjectAction({
  objectType: objFraudScreeningResult,
  apiName: "execute-fraud-screening",
  displayName: "Execute Fraud Screening",
  description: "Run the fraud detection model against a transaction and record the screening outcome.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    riskScore: reqDbl(),
    screeningModelVersion: reqStr(),
    disposition: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionFinalizeSettlementBatch = defineCreateObjectAction({
  objectType: objSettlementBatch,
  apiName: "finalize-settlement-batch",
  displayName: "Finalize Settlement Batch",
  description: "Mark a settlement batch as finalized and submit to the card network.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    batchSequenceNumber: reqInt(),
    totalAmountMinor: reqInt(),
    settlementDate: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionReleaseChargebackHold = defineCreateObjectAction({
  objectType: objChargebackHold,
  apiName: "release-chargeback-hold",
  displayName: "Release Chargeback Hold",
  description: "Release a chargeback hold after successful resolution or deadline expiry.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    chargebackAmountMinor: reqInt(),
    reasonCode: reqStr(),
    holdTimestamp: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionHaltProcessingActor = defineCreateObjectAction({
  objectType: objProcessingActor,
  apiName: "halt-processing-actor",
  displayName: "Halt Processing Actor",
  description: "Set a processing actor to halted supervision level, stopping all new transaction intake.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    actorName: reqStr(),
    graphVersion: reqStr(),
    isOnline: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
