import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace runJurisdictionAssessment {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    applicableRegulation: {
      displayName: 'ApplicableRegulation';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    assessmentTimestamp: {
      displayName: 'AssessmentTimestamp';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    cardholderCountryCode: {
      displayName: 'CardholderCountryCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    complianceScore: {
      displayName: 'ComplianceScore';
      multiplicity: false;
      nullable: true;
      type: 'double';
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
    isCrossBorder: {
      displayName: 'IsCrossBorder';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    merchantCountryCode: {
      displayName: 'MerchantCountryCode';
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
   * Evaluate and record the applicable regulatory jurisdiction for a transaction.
   */
  export interface Params {
    readonly applicableRegulation: ActionParam.PrimitiveType<'string'>;

    readonly assessmentTimestamp?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly cardholderCountryCode: ActionParam.PrimitiveType<'string'>;

    readonly complianceScore?: ActionParam.PrimitiveType<'double'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isCrossBorder?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly merchantCountryCode: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Evaluate and record the applicable regulatory jurisdiction for a transaction.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: runJurisdictionAssessment.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<runJurisdictionAssessment.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Evaluate and record the applicable regulatory jurisdiction for a transaction.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} applicableRegulation
 * @param {ActionParam.PrimitiveType<"timestamp">} [assessmentTimestamp]
 * @param {ActionParam.PrimitiveType<"string">} cardholderCountryCode
 * @param {ActionParam.PrimitiveType<"double">} [complianceScore]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isCrossBorder]
 * @param {ActionParam.PrimitiveType<"string">} merchantCountryCode
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface runJurisdictionAssessment extends ActionDefinition<runJurisdictionAssessment.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'runJurisdictionAssessment';
    description: 'Evaluate and record the applicable regulatory jurisdiction for a transaction.';
    displayName: 'Run Jurisdiction Assessment';
    modifiedEntities: {
      JurisdictionAssessment: {
        created: true;
        modified: false;
      };
    };
    parameters: runJurisdictionAssessment.ParamsDefinition;
    rid: 'ri.action.run-jurisdiction-assessment';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'run-jurisdiction-assessment';

    signatures: runJurisdictionAssessment.Signatures;
  };
  apiName: 'runJurisdictionAssessment';
  type: 'action';
  unsanitizedApiName: 'run-jurisdiction-assessment';
  osdkMetadata: typeof $osdkMetadata;
}

export const runJurisdictionAssessment: runJurisdictionAssessment = {
  apiName: 'runJurisdictionAssessment',
  type: 'action',
  unsanitizedApiName: 'run-jurisdiction-assessment',
  osdkMetadata: $osdkMetadata,
};
