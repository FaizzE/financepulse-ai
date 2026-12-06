import { cache } from "react";
import getRecords from "@/app/actions/getRecords";

// Share this read between server-rendered panels within one render request.
// React invalidates this cache between requests; account data is never shared.
export const getRecentRecords = cache(getRecords);
