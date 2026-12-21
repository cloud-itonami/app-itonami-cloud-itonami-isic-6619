import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { JurisdictionAssessment } from './JurisdictionAssessment.js';
import type { FraudScreening } from './FraudScreening.js';
import type { SettlementBatch } from './SettlementBatch.js';
import type { ChargebackHold } from './ChargebackHold.js';
import type { RepositoryAnchor } from './RepositoryAnchor.js';
import type { SekaiShushuDomain } from './SekaiShushuDomain.js';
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

export namespace CardTransaction {
  export type PropertyKeys =
    | 'authorizedAmountMinor'
    | 'canonicalTargetId'
    | 'cardRef'
    | 'chargebackHeld'
    | 'chargebackReleased'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'jurisdictionIso3'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'settled'
    | 'settlementAmountMinor'
    | 'transactionId'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly assessments: JurisdictionAssessment.ObjectSet;
    readonly canonicalDomain: $SingleLinkAccessor<SekaiShushuDomain>;
    readonly chargebackHold: ChargebackHold.ObjectSet;
    readonly fraudScreenings: FraudScreening.ObjectSet;
    readonly repositoryAnchor: $SingleLinkAccessor<RepositoryAnchor>;
    readonly settlements: SettlementBatch.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AuthorizedAmountMinor'
     */
    readonly authorizedAmountMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CardRef'
     */
    readonly cardRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChargebackHeld'
     */
    readonly chargebackHeld: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ChargebackReleased'
     */
    readonly chargebackReleased: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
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
     *   display name: 'JurisdictionIso3'
     */
    readonly jurisdictionIso3: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Settled'
     */
    readonly settled: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SettlementAmountMinor'
     */
    readonly settlementAmountMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TransactionId'
     */
    readonly transactionId: $PropType['string'];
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

  export interface ObjectSet extends $ObjectSet<CardTransaction, CardTransaction.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CardTransaction.Props = keyof CardTransaction.Props,
  > = $Osdk.Instance<CardTransaction, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CardTransaction.Props = keyof CardTransaction.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CardTransaction extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CardTransaction';
  primaryKeyApiName: 'transactionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CardTransaction.ObjectSet;
    props: CardTransaction.Props;
    linksType: CardTransaction.Links;
    strictProps: CardTransaction.StrictProps;
    requiredProps: 'transactionId';
    apiName: 'CardTransaction';
    description: 'Card transaction intake record for settlement/chargeback processing. Holds only a tokenized cardRef; a raw PAN is never persisted (ADR-0093).';
    displayName: 'Card Transaction';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      assessments: $ObjectMetadata.Link<JurisdictionAssessment, true>;
      canonicalDomain: $ObjectMetadata.Link<SekaiShushuDomain, false>;
      chargebackHold: $ObjectMetadata.Link<ChargebackHold, true>;
      fraudScreenings: $ObjectMetadata.Link<FraudScreening, true>;
      repositoryAnchor: $ObjectMetadata.Link<RepositoryAnchor, false>;
      settlements: $ObjectMetadata.Link<SettlementBatch, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'transactionId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AuthorizedAmountMinor'
       */
      authorizedAmountMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CardRef'
       */
      cardRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChargebackHeld'
       */
      chargebackHeld: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ChargebackReleased'
       */
      chargebackReleased: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'JurisdictionIso3'
       */
      jurisdictionIso3: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Settled'
       */
      settled: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SettlementAmountMinor'
       */
      settlementAmountMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TransactionId'
       */
      transactionId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    rid: 'ri.CardTransaction';
    status: 'ACTIVE';
    titleProperty: 'transactionId';
    type: 'object';
    visibility: undefined;
  };
}

export const CardTransaction = {
  type: 'object',
  apiName: 'CardTransaction',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'transactionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CardTransaction',
  },
} satisfies CardTransaction & { internalDoNotUseMetadata: { rid: string } } as CardTransaction;
