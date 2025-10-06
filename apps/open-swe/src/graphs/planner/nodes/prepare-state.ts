import {
  PlannerGraphState,
} from "@openswe/shared/open-swe/planner/types";
import { Command } from "@langchain/langgraph";

import { GraphConfig } from "@openswe/shared/open-swe/types";

export async function prepareGraphState(
  _state: PlannerGraphState,
  _config: GraphConfig,
): Promise<Command> {
  
  return new Command({
    update: {},
    goto: "initialize-sandbox",
  });
}
