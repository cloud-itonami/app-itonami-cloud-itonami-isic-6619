import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace finalizeSettlementBatch {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    batchSequenceNumber: {
      displayName: 'BatchSequenceNumber';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    isFinalized: {
      displayName: 'IsFinalized';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    networkCode: {
      displayName: 'NetworkCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    settlementDate: {
      displayName: 'SettlementDate';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    totalAmountMinor: {
      displayName: 'TotalAmountMinor';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
   * Mark a settlement batch as finalized and submit to the card network.
   */
  export interface Params {
    readonly batchSequenceNumber: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isFinalized?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly networkCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly settlementDate: ActionParam.PrimitiveType<'timestamp'>;

    readonly totalAmountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Mark a settlement batch as finalized and submit to the card network.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: finalizeSettlementBatch.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<finalizeSettlementBatch.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Mark a settlement batch as finalized and submit to the card network.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} batchSequenceNumber
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isFinalized]
 * @param {ActionParam.PrimitiveType<"string">} [networkCode]
 * @param {ActionParam.PrimitiveType<"timestamp">} settlementDate
 * @param {ActionParam.PrimitiveType<"integer">} totalAmountMinor
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface finalizeSettlementBatch extends ActionDefinition<finalizeSettlementBatch.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'finalizeSettlementBatch';
    description: 'Mark a settlement batch as finalized and submit to the card network.';
    displayName: 'Finalize Settlement Batch';
    modifiedEntities: {
      SettlementBatch: {
        created: true;
        modified: false;
      };
    };
    parameters: finalizeSettlementBatch.ParamsDefinition;
    rid: 'ri.action.finalize-settlement-batch';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'finalize-settlement-batch';

    signatures: finalizeSettlementBatch.Signatures;
  };
  apiName: 'finalizeSettlementBatch';
  type: 'action';
  unsanitizedApiName: 'finalize-settlement-batch';
  osdkMetadata: typeof $osdkMetadata;
}

export const finalizeSettlementBatch: finalizeSettlementBatch = {
  apiName: 'finalizeSettlementBatch',
  type: 'action',
  unsanitizedApiName: 'finalize-settlement-batch',
  osdkMetadata: $osdkMetadata,
};
