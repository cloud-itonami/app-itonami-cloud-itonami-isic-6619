import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCrosswalkEdge {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    conceptNodeId: {
      displayName: 'ConceptNodeId';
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
    crosswalkEdgeId: {
      displayName: 'CrosswalkEdgeId';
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
    mappingRelation: {
      displayName: 'MappingRelation';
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
    targetConceptCode: {
      displayName: 'TargetConceptCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    targetSchemeCode: {
      displayName: 'TargetSchemeCode';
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
   * Record a verified crosswalk edge from ISIC-6619.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly conceptNodeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly crosswalkEdgeId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly mappingRelation: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetConceptCode: ActionParam.PrimitiveType<'string'>;

    readonly targetSchemeCode: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a verified crosswalk edge from ISIC-6619.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordCrosswalkEdge.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCrosswalkEdge.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a verified crosswalk edge from ISIC-6619.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [conceptNodeId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} crosswalkEdgeId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} mappingRelation
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} targetConceptCode
 * @param {ActionParam.PrimitiveType<"string">} targetSchemeCode
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordCrosswalkEdge extends ActionDefinition<recordCrosswalkEdge.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCrosswalkEdge';
    description: 'Record a verified crosswalk edge from ISIC-6619.';
    displayName: 'Record Crosswalk Edge';
    modifiedEntities: {
      Isic6619CrosswalkEdge: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCrosswalkEdge.ParamsDefinition;
    rid: 'ri.action.record-crosswalk-edge';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-crosswalk-edge';

    signatures: recordCrosswalkEdge.Signatures;
  };
  apiName: 'recordCrosswalkEdge';
  type: 'action';
  unsanitizedApiName: 'record-crosswalk-edge';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCrosswalkEdge: recordCrosswalkEdge = {
  apiName: 'recordCrosswalkEdge',
  type: 'action',
  unsanitizedApiName: 'record-crosswalk-edge',
  osdkMetadata: $osdkMetadata,
};
