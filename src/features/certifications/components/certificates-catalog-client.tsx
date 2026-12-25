"use client";

import { Suspense, type FC } from "react";
import { useParams, useSearchParams } from "next/navigation";

import type { CertificateType } from "@/utils/interfaces/types";
import { CertificatesCatalogView } from "./certificates-catalog-view";

interface CertificatesCatalogClientProps {
  certificates: CertificateType[];
}

/**
 * Reads the category and the filters from the address, so that the catalog can
 * live in the layout and stay in place when the category changes.
 */
export const CertificatesCatalogClient: FC<CertificatesCatalogClientProps> = ({
  certificates,
}) => {
  const { slug } = useParams<{ slug?: string[] }>();
  const typeSlug = slug?.[0];

  return (
    <Suspense
      fallback={
        <CertificatesCatalogView
          initialCertificates={certificates}
          initialTypeSlug={typeSlug}
        />
      }
    >
      <FilteredCertificates certificates={certificates} typeSlug={typeSlug} />
    </Suspense>
  );
};

const FilteredCertificates: FC<
  CertificatesCatalogClientProps & { typeSlug?: string }
> = ({ certificates, typeSlug }) => {
  const searchParams = useSearchParams();

  return (
    <CertificatesCatalogView
      initialCertificates={certificates}
      initialTypeSlug={typeSlug}
      initialSearchParams={Object.fromEntries(searchParams.entries())}
    />
  );
};
