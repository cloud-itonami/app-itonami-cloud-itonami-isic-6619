export const REPO_FULL_NAME = "cloud-itonami/app-itonami-cloud-itonami-isic-6619" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-isic-661-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.isic6619" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiCloudItonamiIsic6619" as const;
export const ONTOLOGY_DISPLAY_NAME = "ISIC-6619 Card Settlement Domain" as const;
export const ONTOLOGY_SUMMARY = "ISIC-6619 card settlement domain ontology: jurisdiction assessment, fraud screening, settlement finalization and chargeback holds under the card governor/phase invariants." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  { "apiName": "isic6619ToRepositoryAnchor", "fromObject": "CardTransaction", "targetObject": "gov.RepositoryAnchor", "targetOntology": "west-manifest.governance-core", "foreignKey": "repositoryAnchorId" },
  { "apiName": "isic6619ToCanonicalParent", "fromObject": "CardTransaction", "targetObject": "oac.SekaiShushuDomain", "targetOntology": "itonami.oac.keisan.shushu", "foreignKey": "canonicalTargetId" }
] as const;
export const MD_DOCS_INDEXED = 12 as const;
export const SDK_PACKAGE_NAME = "@itonami/isic-6619-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "CardTransaction": "transactionId",
  "JurisdictionAssessment": "assessmentId",
  "FraudScreening": "screeningId",
  "SettlementBatch": "settlementNumber",
  "ChargebackHold": "transactionId",
  "AuditLedgerEntry": "ledgerEntryId"
} as const;
export const ACTION_BINDINGS = {
  "intake-transaction": { "objectType": "CardTransaction", "primaryKey": "transactionId" },
  "assess-jurisdiction": { "objectType": "JurisdictionAssessment", "primaryKey": "assessmentId" },
  "screen-fraud": { "objectType": "FraudScreening", "primaryKey": "screeningId" },
  "finalize-settlement": { "objectType": "SettlementBatch", "primaryKey": "settlementNumber" },
  "release-chargeback-hold": { "objectType": "ChargebackHold", "primaryKey": "transactionId" }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
