import { fi as fi_common } from "./fi_common";
import { fi_reports } from "./fi_reports";
import { fi_taxa } from "./fi_taxa";
import { fi_acquisitions } from "./fi_acquisitions";
import { fi_suppliers } from "./fi_suppliers";

export const fi = {
  ...fi_common,
  reports: fi_reports,
  taxa: fi_taxa,
  acquisitions: fi_acquisitions,
  suppliers: fi_suppliers,
};
