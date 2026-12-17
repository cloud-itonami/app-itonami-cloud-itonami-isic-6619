import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace confirmTaxonomyScheme {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalParentScheme: {
      displayName: 'CanonicalParentScheme';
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
    codebookDigest: {
      displayName: 'CodebookDigest';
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
    revisionLabel: {
      displayName: 'RevisionLabel';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    schemeCode: {
      displayName: 'SchemeCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    schemeEntryId: {
      displayName: 'SchemeEntryId';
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
   * Confirm ISIC-6619 scheme linkage to itonami .kotoba with VALIDATE_ONLY dry-run.
   */
  export interface Params {
    readonly canonicalParentScheme: ActionParam.PrimitiveType<'string'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly codebookDigest: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly revisionLabel?: ActionParam.PrimitiveType<'string'> | null;

    readonly schemeCode: ActionParam.PrimitiveType<'string'>;

    readonly schemeEntryId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Confirm ISIC-6619 scheme linkage to itonami .kotoba with VALIDATE_ONLY dry-run.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: confirmTaxonomyScheme.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<confirmTaxonomyScheme.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Confirm ISIC-6619 scheme linkage to itonami .kotoba with VALIDATE_ONLY dry-run.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} canonicalParentScheme
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} codebookDigest
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} [revisionLabel]
 * @param {ActionParam.PrimitiveType<"string">} schemeCode
 * @param {ActionParam.PrimitiveType<"string">} schemeEntryId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface confirmTaxonomyScheme extends ActionDefinition<confirmTaxonomyScheme.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'confirmTaxonomyScheme';
    description: 'Confirm ISIC-6619 scheme linkage to itonami .kotoba with VALIDATE_ONLY dry-run.';
    displayName: 'Confirm Taxonomy Scheme';
    modifiedEntities: {
      Isic6619SchemeEntry: {
        created: true;
        modified: false;
      };
    };
    parameters: confirmTaxonomyScheme.ParamsDefinition;
    rid: 'ri.action.confirm-taxonomy-scheme';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'confirm-taxonomy-scheme';

    signatures: confirmTaxonomyScheme.Signatures;
  };
  apiName: 'confirmTaxonomyScheme';
  type: 'action';
  unsanitizedApiName: 'confirm-taxonomy-scheme';
  osdkMetadata: typeof $osdkMetadata;
}

export const confirmTaxonomyScheme: confirmTaxonomyScheme = {
  apiName: 'confirmTaxonomyScheme',
  type: 'action',
  unsanitizedApiName: 'confirm-taxonomy-scheme',
  osdkMetadata: $osdkMetadata,
};
