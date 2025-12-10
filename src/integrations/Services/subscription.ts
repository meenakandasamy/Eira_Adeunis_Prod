import { baseUrl } from "./baseUrl";

import {
  SubscriptionPayloadSchema,
  SubscriptionUpdateSchema,
} from "@/Validation/Schema/subscriptionSchema";

import type {
  SubscriptionDTOType,
  SubscriptionUpdateDTOType,
} from "@/Validation/Schema/subscriptionSchema";

import { Validator } from "@/Validation/Schema/ValidatorData";

export enum SubscriptionQuery {
  GET_SUBSCRIPTION_LIST = "getSubscriptionList",
 
}

enum SubscriptionEndpoints {
  getAllSubscription = import.meta.env.VITE_SUBSCRIPTION_FIND_DETAILS_BY_SITEID,
  
}
export const FetchAllSubscriptions = async (siteId: number) => {
  try {
    const response = await baseUrl.get(
      `${SubscriptionEndpoints.getAllSubscription}?siteId=${siteId}`
    );

    const validated = SubscriptionPayloadSchema.array().parse(response.data);

    return validated;
  } catch (error: any) {
    console.error("Error fetching subscriptions:", error.message);
    throw error;
  }
};
export const subscription = {
  FetchAllSubscriptions
}