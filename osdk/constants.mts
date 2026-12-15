export const REPO_FULL_NAME = "cloud-itonami/app-itonami-cloud-itonami-isic-6619" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-isic-661-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.cardtransactionsettlement" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiCloudItonamiIsic6619" as const;
export const ONTOLOGY_DISPLAY_NAME = "Card Transaction Processing & Settlement" as const;
export const ONTOLOGY_SUMMARY = "Ontology for ISIC Rev.5 6619 card-transaction processing actors covering intake, jurisdiction assessment, fraud screening, settlement finalization, and chargeback-hold release." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/card-transaction-settlement-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "TransactionRecord": "entityId",
  "JurisdictionAssessment": "entityId",
  "FraudScreeningResult": "entityId",
  "SettlementBatch": "entityId",
  "ChargebackHold": "entityId",
  "ProcessingActor": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "intake-transaction": {
    "objectType": "TransactionRecord",
    "primaryKey": "entityId"
  },
  "run-jurisdiction-assessment": {
    "objectType": "JurisdictionAssessment",
    "primaryKey": "entityId"
  },
  "execute-fraud-screening": {
    "objectType": "FraudScreeningResult",
    "primaryKey": "entityId"
  },
  "finalize-settlement-batch": {
    "objectType": "SettlementBatch",
    "primaryKey": "entityId"
  },
  "release-chargeback-hold": {
    "objectType": "ChargebackHold",
    "primaryKey": "entityId"
  },
  "halt-processing-actor": {
    "objectType": "ProcessingActor",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
