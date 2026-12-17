import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export type OsdkObjectLinks$DomainGovernedArtifact = {};

export namespace DomainGovernedArtifact {
  export type PropertyKeys = 'egressPermitted' | 'executionMode' | 'governanceStatus' | 'validationDigest';

  export interface Props {
    /**
     *   display name: 'Egress Permitted',
     *
     *   description: True only when a reviewed egress rule allowed external traffic (Green-Cross default is egress-off).
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   display name: 'Execution Mode',
     *
     *   description: VALIDATE_ONLY or VALIDATE_AND_EXECUTE.
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   display name: 'Governance Status',
     *
     *   description: Governance status label of the artifact.
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   display name: 'Validation Digest',
     *
     *   description: SHA-256 of the last VALIDATE_ONLY result.
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DomainGovernedArtifact, DomainGovernedArtifact.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomainGovernedArtifact.Props = keyof DomainGovernedArtifact.Props,
  > = $Osdk.Instance<DomainGovernedArtifact, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomainGovernedArtifact.Props = keyof DomainGovernedArtifact.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DomainGovernedArtifact extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'DomainGovernedArtifact';
  __DefinitionMetadata?: {
    objectSet: DomainGovernedArtifact.ObjectSet;
    props: DomainGovernedArtifact.Props;
    linksType: OsdkObjectLinks$DomainGovernedArtifact;
    strictProps: DomainGovernedArtifact.StrictProps;
    apiName: 'DomainGovernedArtifact';
    description: 'west-manifest gov/DomainGovernedArtifact (governance-core a209aca5): Governance shell carried by every governed artifact: digest of the last validation, execution mode, whether egress was permitted, and governance status. Replaces the per-repo DomainGovernedArtifact copies.';
    displayName: 'DomainGovernedArtifact';
    implementedBy: [];
    implements: [];
    links: {};
    properties: {
      /**
       *   display name: 'Egress Permitted',
       *
       *   description: True only when a reviewed egress rule allowed external traffic (Green-Cross default is egress-off).
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   display name: 'Execution Mode',
       *
       *   description: VALIDATE_ONLY or VALIDATE_AND_EXECUTE.
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Governance Status',
       *
       *   description: Governance status label of the artifact.
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Validation Digest',
       *
       *   description: SHA-256 of the last VALIDATE_ONLY result.
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.DomainGovernedArtifact';
    type: 'interface';
  };
}

export const DomainGovernedArtifact = {
  type: 'interface',
  apiName: 'DomainGovernedArtifact',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.DomainGovernedArtifact',
  },
} satisfies DomainGovernedArtifact & { internalDoNotUseMetadata: { rid: string } } as DomainGovernedArtifact;
