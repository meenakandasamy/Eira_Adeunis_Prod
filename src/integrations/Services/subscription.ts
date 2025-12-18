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
  SAVE_SUBSCRIPTION_DETAILS = "saveSubscriptionDetails",
  UPDATE_SUBSCRIPTION_DETAILS = "updateSubscriptionDetails",
 
}

enum SubscriptionEndpoints {
  getAllSubscription = import.meta.env.VITE_SUBSCRIPTION_FIND_DETAILS_BY_SITEID,
  saveSubscriptionDetails = import.meta.env.VITE_SUBSCRIPTION_SAVE_DETAILS,
    updateSubscriptionDetails = import.meta.env.VITE_SUBSCRIPTION_UPDATE_DETAILS,
     deleteSubscription = import.meta.env.VITE_SUBSCRIPTION_DELETE,
  
}
export const FetchAllSubscriptions = async (siteId: number) => {
  try {
    const response = await baseUrl.get(
      `${SubscriptionEndpoints.getAllSubscription}/${siteId}`
    );

    const validated = SubscriptionPayloadSchema.array().parse(response.data);

    return response.data;
  } catch (error: any) {
    console.error("Error fetching subscriptions:", error.message);
    throw error;
  }
};
export const SaveSubscription = async (data: { Subscription: SubscriptionDTOType }) => {
  try {
    // ✅ Validate request body using Zod
    const parsedData = Validator.parse(SubscriptionPayloadSchema, data.Subscription);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }

    // ✅ API call
    const response = await baseUrl.post(
      `${SubscriptionEndpoints.saveSubscriptionDetails}`,
      parsedData.data
    );

    return response.data;

  } catch (error: any) {
    console.error("Error saving subscription:", error.message);
    throw error;
  }
};

export const UpdateSubscription = async (data: {
  subDetailsId: number;
  Subscription: SubscriptionUpdateDTOType;
}) => {
  try {
console.log(data.subDetailsId);


    const parsedData = Validator.parse(
      SubscriptionUpdateSchema,
      data.Subscription
    );

    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${SubscriptionEndpoints.updateSubscriptionDetails}/${data.subDetailsId}`,
      parsedData.data
    );

    return response.data;
  } catch (error: any) {
    console.error('Error updating subscription:', error);
    throw error;
  }
};
export const Deleteubscription = async (data: {
  subDetailsId: number;
}) => {
  console.log(data);
  
  try {
    const response = await baseUrl.delete(
      `${SubscriptionEndpoints.deleteSubscription}/${data.subDetailsId}`,
    );

    return response.data;
  } catch (error: any) {
    console.error('Error updating subscription:', error);
    throw error;
  }
};


export const subscription = {
  FetchAllSubscriptions,
  SaveSubscription,
  UpdateSubscription,
  Deleteubscription
}