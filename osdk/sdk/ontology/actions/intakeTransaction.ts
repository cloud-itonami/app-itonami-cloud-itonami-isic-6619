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
    amountMinor: {
      displayName: 'AmountMinor';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    cardNumberHash: {
      displayName: 'CardNumberHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    currencyCode: {
      displayName: 'CurrencyCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
    intakeTimestamp: {
      displayName: 'IntakeTimestamp';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    merchantCategoryCode: {
      displayName: 'MerchantCategoryCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    settlementStatus: {
      displayName: 'SettlementStatus';
      multiplicity: false;
      nullable: true;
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
   * Create a new transaction record from an incoming card authorization request.
   */
  export interface Params {
    readonly amountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly cardNumberHash: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly currencyCode: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly intakeTimestamp?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly merchantCategoryCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly settlementStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a new transaction record from an incoming card authorization request.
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
 * Create a new transaction record from an incoming card authorization request.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} amountMinor
 * @param {ActionParam.PrimitiveType<"string">} cardNumberHash
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} currencyCode
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} [intakeTimestamp]
 * @param {ActionParam.PrimitiveType<"string">} [merchantCategoryCode]
 * @param {ActionParam.PrimitiveType<"string">} [settlementStatus]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface intakeTransaction extends ActionDefinition<intakeTransaction.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'intakeTransaction';
    description: 'Create a new transaction record from an incoming card authorization request.';
    displayName: 'Intake Transaction';
    modifiedEntities: {
      TransactionRecord: {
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
