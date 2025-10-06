import { v4 as uuidv4 } from "uuid";
import { GraphConfig } from "@openswe/shared/open-swe/types";
import {
  ManagerGraphState,
  ManagerGraphUpdate,
} from "@openswe/shared/open-swe/manager/types";
import {
  LOCAL_MODE_HEADER,
  MANAGER_GRAPH_ID,
  OPEN_SWE_STREAM_MODE,
} from "@openswe/shared/constants";
import { createLangGraphClient } from "../../../utils/langgraph-client.js";
import { AIMessage, BaseMessage, HumanMessage } from "@langchain/core/messages";
import { getDefaultHeaders } from "../../../utils/default-headers.js";
import { getCustomConfigurableFields } from "@openswe/shared/open-swe/utils/config";
import { StreamMode } from "@langchain/langgraph-sdk";
import { isLocalMode } from "@openswe/shared/open-swe/local-mode";
// import { createLogger, LogLevel } from "../../../utils/logger.js";

// const logger = createLogger(LogLevel.INFO, "CreateNewSession");

/**
 * Create new manager session.
 * This node will extract the issue title & body from the conversation history,
 * create a new issue with those fields, then start a new manager session to
 * handle the user's new request/GitHub issue.
 */
export async function createNewSession(
  state: ManagerGraphState,
  config: GraphConfig,
): Promise<ManagerGraphUpdate> {
  const inputMessages: BaseMessage[] = [
    new HumanMessage({
      id: uuidv4(),
      content: `This is a placeholder message until we figure out what to put here`,
    }),
    new AIMessage({
      id: uuidv4(),
      content:
        "I've started a planning session for your request!",
    }),
  ];

  const isLocal = isLocalMode(config);
  const defaultHeaders = isLocal
    ? { [LOCAL_MODE_HEADER]: "true" }
    : getDefaultHeaders(config);

  const langGraphClient = createLangGraphClient({
    defaultHeaders,
  });

  const newManagerThreadId = uuidv4();
  const commandUpdate: ManagerGraphUpdate = {
    targetRepository: state.targetRepository,
    messages: inputMessages,
    branchName: "main",
  };
  await langGraphClient.runs.create(newManagerThreadId, MANAGER_GRAPH_ID, {
    input: {},
    command: {
      update: commandUpdate,
      goto: "start-planner",
    },
    config: {
      recursion_limit: 400,
      configurable: getCustomConfigurableFields(config),
    },
    ifNotExists: "create",
    streamResumable: true,
    streamMode: OPEN_SWE_STREAM_MODE as StreamMode[],
  });

  return {
    messages: [
      new AIMessage({
        id: uuidv4(),
        content: `Success! I just created a new session for your request. Thread ID: \`${newManagerThreadId}\`

Click [here](/chat/${newManagerThreadId}) to view the thread.`,
      }),
    ],
  };
}
