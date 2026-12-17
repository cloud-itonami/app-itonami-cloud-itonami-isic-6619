import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Isic6619SchemeEntry } from './Isic6619SchemeEntry.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace BunruiTaikeiScheme {
  export type PropertyKeys = 'canonicalCode' | 'schemeId';

  export interface Links {
    readonly isic6619SchemeItems: Isic6619SchemeEntry.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Canonical Code'
     */
    readonly canonicalCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Canonical Parent ID'
     */
    readonly schemeId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BunruiTaikeiScheme, BunruiTaikeiScheme.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BunruiTaikeiScheme.Props = keyof BunruiTaikeiScheme.Props,
  > = $Osdk.Instance<BunruiTaikeiScheme, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BunruiTaikeiScheme.Props = keyof BunruiTaikeiScheme.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BunruiTaikeiScheme extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'oac.BunruiTaikeiScheme';
  primaryKeyApiName: 'schemeId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: BunruiTaikeiScheme.ObjectSet;
    props: BunruiTaikeiScheme.Props;
    linksType: BunruiTaikeiScheme.Links;
    strictProps: BunruiTaikeiScheme.StrictProps;
    requiredProps: 'schemeId';
    apiName: 'oac.BunruiTaikeiScheme';
    description: undefined;
    displayName: 'Bunrui Taikei Scheme';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      isic6619SchemeItems: $ObjectMetadata.Link<Isic6619SchemeEntry, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'schemeId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Canonical Code'
       */
      canonicalCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Canonical Parent ID'
       */
      schemeId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.oac.BunruiTaikeiScheme';
    status: 'ACTIVE';
    titleProperty: 'schemeId';
    type: 'object';
    visibility: undefined;
  };
}

export const BunruiTaikeiScheme = {
  type: 'object',
  apiName: 'oac.BunruiTaikeiScheme',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'schemeId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.oac.BunruiTaikeiScheme',
  },
} satisfies BunruiTaikeiScheme & { internalDoNotUseMetadata: { rid: string } } as BunruiTaikeiScheme;
