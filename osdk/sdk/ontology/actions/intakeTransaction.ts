import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace intakeTransaction {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    authorizedAmountMinor: {
      displayName: 'AuthorizedAmountMinor';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    cardRef: {
      displayName: 'CardRef';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    chargebackHeld: {
      displayName: 'ChargebackHeld';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    chargebackReleased: {
      displayName: 'ChargebackReleased';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    jurisdictionIso3: {
      displayName: 'JurisdictionIso3';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    settled: {
      displayName: 'Settled';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    settlementAmountMinor: {
      displayName: 'SettlementAmountMinor';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    transactionId: {
      displayName: 'TransactionId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Intake a card transaction for settlement/chargeback processing. Only a tokenized cardRef is stored.
   */
  export interface Params {
    readonly authorizedAmountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly cardRef: ActionParam.PrimitiveType<'string'>;

    readonly chargebackHeld: ActionParam.PrimitiveType<'boolean'>;

    readonly chargebackReleased: ActionParam.PrimitiveType<'boolean'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly jurisdictionIso3: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly settled: ActionParam.PrimitiveType<'boolean'>;

    readonly settlementAmountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly transactionId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Intake a card transaction for settlement/chargeback processing. Only a tokenized cardRef is stored.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: intakeTransaction.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<intakeTransaction.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Intake a card transaction for settlement/chargeback processing. Only a tokenized cardRef is stored.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} authorizedAmountMinor
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} cardRef
 * @param {ActionParam.PrimitiveType<"boolean">} chargebackHeld
 * @param {ActionParam.PrimitiveType<"boolean">} chargebackReleased
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} jurisdictionIso3
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"boolean">} settled
 * @param {ActionParam.PrimitiveType<"integer">} settlementAmountMinor
 * @param {ActionParam.PrimitiveType<"string">} transactionId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface intakeTransaction extends ActionDefinition<intakeTransaction.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'intakeTransaction';
    description: 'Intake a card transaction for settlement/chargeback processing. Only a tokenized cardRef is stored.';
    displayName: 'Intake Transaction';
    modifiedEntities: {
      CardTransaction: {
        created: true;
        modified: false;
      };
    };
    parameters: intakeTransaction.ParamsDefinition;
    rid: 'ri.action.intake-transaction';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'intake-transaction';

    signatures: intakeTransaction.Signatures;
  };
  apiName: 'intakeTransaction';
  type: 'action';
  unsanitizedApiName: 'intake-transaction';
  osdkMetadata: typeof $osdkMetadata;
}

export const intakeTransaction: intakeTransaction = {
  apiName: 'intakeTransaction',
  type: 'action',
  unsanitizedApiName: 'intake-transaction',
  osdkMetadata: $osdkMetadata,
};
