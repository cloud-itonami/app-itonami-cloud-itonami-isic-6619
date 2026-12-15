import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace haltProcessingActor {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorName: {
      displayName: 'ActorName';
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
    graphVersion: {
      displayName: 'GraphVersion';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isOnline: {
      displayName: 'IsOnline';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    lastHeartbeat: {
      displayName: 'LastHeartbeat';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    supervisionLevel: {
      displayName: 'SupervisionLevel';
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
   * Set a processing actor to halted supervision level, stopping all new transaction intake.
   */
  export interface Params {
    readonly actorName: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly graphVersion: ActionParam.PrimitiveType<'string'>;

    readonly isOnline: ActionParam.PrimitiveType<'boolean'>;

    readonly lastHeartbeat?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly supervisionLevel?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Set a processing actor to halted supervision level, stopping all new transaction intake.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: haltProcessingActor.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<haltProcessingActor.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Set a processing actor to halted supervision level, stopping all new transaction intake.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} actorName
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} graphVersion
 * @param {ActionParam.PrimitiveType<"boolean">} isOnline
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastHeartbeat]
 * @param {ActionParam.PrimitiveType<"string">} [supervisionLevel]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface haltProcessingActor extends ActionDefinition<haltProcessingActor.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'haltProcessingActor';
    description: 'Set a processing actor to halted supervision level, stopping all new transaction intake.';
    displayName: 'Halt Processing Actor';
    modifiedEntities: {
      ProcessingActor: {
        created: true;
        modified: false;
      };
    };
    parameters: haltProcessingActor.ParamsDefinition;
    rid: 'ri.action.halt-processing-actor';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'halt-processing-actor';

    signatures: haltProcessingActor.Signatures;
  };
  apiName: 'haltProcessingActor';
  type: 'action';
  unsanitizedApiName: 'halt-processing-actor';
  osdkMetadata: typeof $osdkMetadata;
}

export const haltProcessingActor: haltProcessingActor = {
  apiName: 'haltProcessingActor',
  type: 'action',
  unsanitizedApiName: 'halt-processing-actor',
  osdkMetadata: $osdkMetadata,
};
