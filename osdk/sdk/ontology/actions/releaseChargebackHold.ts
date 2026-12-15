import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace releaseChargebackHold {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    chargebackAmountMinor: {
      displayName: 'ChargebackAmountMinor';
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
    holdTimestamp: {
      displayName: 'HoldTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    isReleased: {
      displayName: 'IsReleased';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    reasonCode: {
      displayName: 'ReasonCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseDeadline: {
      displayName: 'ReleaseDeadline';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
   * Release a chargeback hold after successful resolution or deadline expiry.
   */
  export interface Params {
    readonly chargebackAmountMinor: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly holdTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly isReleased?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly reasonCode: ActionParam.PrimitiveType<'string'>;

    readonly releaseDeadline?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Release a chargeback hold after successful resolution or deadline expiry.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: releaseChargebackHold.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<releaseChargebackHold.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Release a chargeback hold after successful resolution or deadline expiry.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} chargebackAmountMinor
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} holdTimestamp
 * @param {ActionParam.PrimitiveType<"boolean">} [isReleased]
 * @param {ActionParam.PrimitiveType<"string">} reasonCode
 * @param {ActionParam.PrimitiveType<"timestamp">} [releaseDeadline]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface releaseChargebackHold extends ActionDefinition<releaseChargebackHold.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'releaseChargebackHold';
    description: 'Release a chargeback hold after successful resolution or deadline expiry.';
    displayName: 'Release Chargeback Hold';
    modifiedEntities: {
      ChargebackHold: {
        created: true;
        modified: false;
      };
    };
    parameters: releaseChargebackHold.ParamsDefinition;
    rid: 'ri.action.release-chargeback-hold';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'release-chargeback-hold';

    signatures: releaseChargebackHold.Signatures;
  };
  apiName: 'releaseChargebackHold';
  type: 'action';
  unsanitizedApiName: 'release-chargeback-hold';
  osdkMetadata: typeof $osdkMetadata;
}

export const releaseChargebackHold: releaseChargebackHold = {
  apiName: 'releaseChargebackHold',
  type: 'action',
  unsanitizedApiName: 'release-chargeback-hold',
  osdkMetadata: $osdkMetadata,
};
