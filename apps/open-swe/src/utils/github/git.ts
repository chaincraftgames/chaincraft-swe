import { Sandbox } from "@daytonaio/sdk";
import { createLogger, LogLevel } from "../logger.js";
import { TargetRepository } from "@openswe/shared/open-swe/types";
import { getSandboxErrorFields } from "../sandbox-error-fields.js";
import { getRepoAbsolutePath } from "@openswe/shared/git";

const logger = createLogger(LogLevel.INFO, "GitHub-Git");

/**
 * Parses git status output and returns an array of file paths.
 * Removes the git status indicators (first 3 characters) from each line.
 */
export function parseGitStatusOutput(gitStatusOutput: string): string[] {
  return gitStatusOutput
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => line.substring(3))
    .filter(Boolean);
}

export async function pullLatestChanges(
  _absoluteRepoDir: string,
  _sandbox: Sandbox,
): Promise<boolean> {
    return false;
}

/**
 * Securely clones a GitHub repository using temporary credential helper.
 * The GitHub installation token is never persisted in the Git configuration or remote URLs.
 */
export async function cloneRepo(
  sandbox: Sandbox,
  targetRepository: TargetRepository,
): Promise<string> {
  const absoluteRepoDir = getRepoAbsolutePath(targetRepository);
  const cloneUrl = `https://github.com/${targetRepository.owner}/${targetRepository.repo}.git`;
  const branchName = "main";

  try {
    // Attempt to clone the repository
    return await performClone(sandbox, cloneUrl, {
      branchName,
      targetRepository,
      absoluteRepoDir,
    });
  } catch (error) {
    const errorFields = getSandboxErrorFields(error);
    logger.error("Clone repo failed", errorFields ?? error);
    throw error;
  }
}

/**
 * Performs the actual Git clone operation, handling branch-specific logic.
 * Returns the branch name that was cloned.
 */
async function performClone(
  sandbox: Sandbox,
  cloneUrl: string,
  args: {
    branchName: string | "main";
    targetRepository: TargetRepository;
    absoluteRepoDir: string;
  },
): Promise<string> {
  const {
    branchName,
    targetRepository,
    absoluteRepoDir,
  } = args;
  logger.info("Cloning repository", {
    repoPath: `${targetRepository.owner}/${targetRepository.repo}`,
    branch: branchName,
    baseCommit: targetRepository.baseCommit,
  });

  await sandbox.git.clone(
    cloneUrl,
    absoluteRepoDir,
    branchName,
    undefined,
    "git",
  );

  logger.info("Successfully cloned repository", {
    repoPath: `${targetRepository.owner}/${targetRepository.repo}`,
    branch: branchName,
    baseCommit: targetRepository.baseCommit,
  });

  if (targetRepository.baseCommit) {
    return targetRepository.baseCommit;
  }

  if (!branchName) {
    throw new Error("Branch name is required");
  }

  

  try {
    logger.info("Creating branch", {
      branch: branchName,
    });

    await sandbox.git.createBranch(absoluteRepoDir, branchName);

    logger.info("Created branch", {
      branch: branchName,
    });
  } catch (error) {
    logger.error("Failed to create branch, checking out branch", {
      branch: branchName,
      error:
        error instanceof Error
          ? { name: error.name, message: error.message }
          : String(error),
    });
  }

  return branchName;
}

export interface CheckoutFilesOptions {
  sandbox: Sandbox;
  repoDir: string;
  commitSha: string;
  filePaths: string[];
}
