import {useQuery} from "@tanstack/vue-query";
import axios from "axios";

export function useLiveTiming(url) {
  return useQuery({
    queryKey: ['live-timing'],
    queryFn: async () => {
      const response = await axios.get(url)

      const [event, ...drivers] = response.data

      return {event, drivers}
    },
    refetchInterval: 2000,
    retry: 3,
    retryDelay: 3000,
  })
}
