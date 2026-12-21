import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace finalizeSettlement {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amountMinor: {
      displayName: 'AmountMinor';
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
    humanApprovalRef: {
      displayName: 'HumanApprovalRef';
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
    settlementNumber: {
      displayName: 'SettlementNumber';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
   * ACTUATION: finalize a settlement batch. Settlement must not exceed the authorized amount; double settlement is rejected. Requires human approval.
   */
  export interface Params {
    readonly amountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly humanApprovalRef: ActionParam.PrimitiveType<'string'>;

    readonly jurisdictionIso3: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly settlementNumber: ActionParam.PrimitiveType<'string'>;

    readonly transactionId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * ACTUATION: finalize a settlement batch. Settlement must not exceed the authorized amount; double settlement is rejected. Requires human approval.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: finalizeSettlement.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<finalizeSettlement.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * ACTUATION: finalize a settlement batch. Settlement must not exceed the authorized amount; double settlement is rejected. Requires human approval.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} amountMinor
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} humanApprovalRef
 * @param {ActionParam.PrimitiveType<"string">} jurisdictionIso3
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} settlementNumber
 * @param {ActionParam.PrimitiveType<"string">} transactionId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface finalizeSettlement extends ActionDefinition<finalizeSettlement.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'finalizeSettlement';
    description: 'ACTUATION: finalize a settlement batch. Settlement must not exceed the authorized amount; double settlement is rejected. Requires human approval.';
    displayName: 'Finalize Settlement';
    modifiedEntities: {
      SettlementBatch: {
        created: true;
        modified: false;
      };
    };
    parameters: finalizeSettlement.ParamsDefinition;
    rid: 'ri.action.finalize-settlement';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'finalize-settlement';

    signatures: finalizeSettlement.Signatures;
  };
  apiName: 'finalizeSettlement';
  type: 'action';
  unsanitizedApiName: 'finalize-settlement';
  osdkMetadata: typeof $osdkMetadata;
}

export const finalizeSettlement: finalizeSettlement = {
  apiName: 'finalizeSettlement',
  type: 'action',
  unsanitizedApiName: 'finalize-settlement',
  osdkMetadata: $osdkMetadata,
};
