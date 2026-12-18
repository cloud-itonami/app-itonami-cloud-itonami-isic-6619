import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerConceptNode {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalLabel: {
      displayName: 'CanonicalLabel';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    classificationCode: {
      displayName: 'ClassificationCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    conceptNodeId: {
      displayName: 'ConceptNodeId';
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
    hierarchyDepth: {
      displayName: 'HierarchyDepth';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    parentConceptCode: {
      displayName: 'ParentConceptCode';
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
    schemeEntryId: {
      displayName: 'SchemeEntryId';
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
   * Deterministically register a ISIC-6619 concept node from the official codebook.
   */
  export interface Params {
    readonly canonicalLabel: ActionParam.PrimitiveType<'string'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly classificationCode: ActionParam.PrimitiveType<'string'>;

    readonly conceptNodeId: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hierarchyDepth: ActionParam.PrimitiveType<'integer'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly parentConceptCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly schemeEntryId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deterministically register a ISIC-6619 concept node from the official codebook.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerConceptNode.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerConceptNode.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deterministically register a ISIC-6619 concept node from the official codebook.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} canonicalLabel
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} classificationCode
 * @param {ActionParam.PrimitiveType<"string">} conceptNodeId
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} hierarchyDepth
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [parentConceptCode]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} [schemeEntryId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerConceptNode extends ActionDefinition<registerConceptNode.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerConceptNode';
    description: 'Deterministically register a ISIC-6619 concept node from the official codebook.';
    displayName: 'Register Concept Node';
    modifiedEntities: {
      Isic6619ConceptNode: {
        created: true;
        modified: false;
      };
    };
    parameters: registerConceptNode.ParamsDefinition;
    rid: 'ri.action.register-concept-node';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-concept-node';

    signatures: registerConceptNode.Signatures;
  };
  apiName: 'registerConceptNode';
  type: 'action';
  unsanitizedApiName: 'register-concept-node';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerConceptNode: registerConceptNode = {
  apiName: 'registerConceptNode',
  type: 'action',
  unsanitizedApiName: 'register-concept-node',
  osdkMetadata: $osdkMetadata,
};
