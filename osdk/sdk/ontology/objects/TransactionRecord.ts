import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { JurisdictionAssessment } from './JurisdictionAssessment.js';
import type { FraudScreeningResult } from './FraudScreeningResult.js';
import type { SettlementBatch } from './SettlementBatch.js';
import type { ChargebackHold } from './ChargebackHold.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace TransactionRecord {
  export type PropertyKeys =
    | 'amountMinor'
    | 'cardNumberHash'
    | 'createdAt'
    | 'currencyCode'
    | 'egressPermitted'
    | 'entityId'
    | 'executionMode'
    | 'governanceStatus'
    | 'intakeTimestamp'
    | 'merchantCategoryCode'
    | 'settlementStatus'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly chargebackHolds: $SingleLinkAccessor<ChargebackHold>;
    readonly fraudScreeningResults: FraudScreeningResult.ObjectSet;
    readonly jurisdictionAssessments: JurisdictionAssessment.ObjectSet;
    readonly settlementBatches: $SingleLinkAccessor<SettlementBatch>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AmountMinor'
     */
    readonly amountMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CardNumberHash'
     */
    readonly cardNumberHash: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CurrencyCode'
     */
    readonly currencyCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityId'
     */
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IntakeTimestamp'
     */
    readonly intakeTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MerchantCategoryCode'
     */
    readonly merchantCategoryCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SettlementStatus'
     */
    readonly settlementStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TransactionRecord, TransactionRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TransactionRecord.Props = keyof TransactionRecord.Props,
  > = $Osdk.Instance<TransactionRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TransactionRecord.Props = keyof TransactionRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TransactionRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TransactionRecord';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TransactionRecord.ObjectSet;
    props: TransactionRecord.Props;
    linksType: TransactionRecord.Links;
    strictProps: TransactionRecord.StrictProps;
    requiredProps: 'entityId';
    apiName: 'TransactionRecord';
    description: 'An individual card transaction flowing through the processing pipeline from intake to settlement.';
    displayName: 'Transaction Record';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      DomainGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      DomainGovernedArtifact: {};
    };
    links: {
      chargebackHolds: $ObjectMetadata.Link<ChargebackHold, false>;
      fraudScreeningResults: $ObjectMetadata.Link<FraudScreeningResult, true>;
      jurisdictionAssessments: $ObjectMetadata.Link<JurisdictionAssessment, true>;
      settlementBatches: $ObjectMetadata.Link<SettlementBatch, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AmountMinor'
       */
      amountMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CardNumberHash'
       */
      cardNumberHash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CurrencyCode'
       */
      currencyCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityId'
       */
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IntakeTimestamp'
       */
      intakeTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MerchantCategoryCode'
       */
      merchantCategoryCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SettlementStatus'
       */
      settlementStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.TransactionRecord';
    status: 'ACTIVE';
    titleProperty: 'entityId';
    type: 'object';
    visibility: undefined;
  };
}

export const TransactionRecord = {
  type: 'object',
  apiName: 'TransactionRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TransactionRecord',
  },
} satisfies TransactionRecord & { internalDoNotUseMetadata: { rid: string } } as TransactionRecord;
