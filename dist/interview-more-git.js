iqExpand(3,"highest",`
git-model¦What does git init do?¦It initializes a Git repository in a directory, creating metadata for objects, references and configuration; it does not automatically commit existing files.
git-model¦What is the difference between git status and git diff?¦Status summarizes tracked, staged and untracked changes and branch state. Diff shows content changes, with options to compare index, working tree or commits.
git-model¦Why must changes usually be staged before committing?¦A normal commit records the index snapshot, not every working tree change. Staging lets you select a logically coherent set of edits.
git-model¦How can you inspect only staged changes?¦Run git diff --staged or git diff --cached; it compares the index to HEAD and shows what a normal commit would include.
git-branches¦What does HEAD~2 refer to?¦It follows the first-parent relationship twice from HEAD. In merge history this is not necessarily the second most recent commit in chronological order.
git-branches¦How do you create a branch starting at an older commit without switching?¦Use git branch <name> <commit> after verifying the target. The working tree and HEAD remain unchanged.
git-merge¦What does git status show during a merge conflict?¦It reports unmerged paths and indicates the merge state. Use git diff and inspect conflict stages to decide a correct resolution before staging.
git-merge¦What is a fast-forward merge?¦When the target branch tip is an ancestor of the incoming tip, moving the target pointer forward integrates history without requiring a new merge commit.
git-rebase¦Why does rebasing typically create new commit hashes?¦Replayed commits have different parents and possibly changed metadata/content. Commit IDs depend on those contents, so the new history has distinct identities.
git-undo¦How do you undo your last commit while preserving your edits staged?¦For unpublished history, git reset --soft HEAD~1 moves the branch back without changing index or working tree. Inspect status and avoid rewriting shared history casually.
git-undo¦How does git restore differ from git reset?¦Restore primarily copies selected file content into working tree or index. Reset can move HEAD/branch and update index and working tree depending on mode.
git-remotes¦What does the name origin mean?¦It is a conventional remote name, usually created by clone. It is a local alias for a remote configuration, not a magic server or branch.
git-remotes¦How do you check remote URLs?¦Use git remote -v to inspect fetch and push URLs; verify the destination before pushing, especially when multiple remotes exist.
git-remotes¦What does git clone create locally?¦It normally creates a repository, downloads objects and remote refs, configures an origin and checks out a branch, subject to clone options.
git-github¦What are the base and compare branches of a pull request?¦The base is the intended destination. The compare/head branch contains the proposed changes; choosing the wrong base can include unwanted history or diffs.
git-github¦What is the difference between a fork and a branch?¦A branch is a reference within a repository. A fork is a separate hosted repository related to an upstream repository, with its own permissions and refs.
git-tools¦What is the purpose of .gitignore?¦It specifies patterns for intentionally untracked files. It does not automatically stop tracking files already committed or staged.
linux-shell¦What does cd - do?¦It changes to the previous working directory in shells supporting the standard OLDPWD behavior and commonly prints the destination.
linux-permissions¦How can you add executable permission for only the file owner?¦Use chmod u+x file; symbolic mode changes only the requested permission bits rather than replacing the entire permission mask.
linux-process¦What is a PID?¦A process identifier is an OS-assigned number identifying a live process in a PID namespace. Numbers can be reused after processes exit.
`);
iqExpand(3,"common",`
git-model¦What information does a Git commit store?¦It contains a tree snapshot reference, parent commit IDs, author/committer metadata and message. File contents are represented through tree and blob objects.
git-model¦What is git log --oneline useful for?¦It displays compact commit identifiers and subject lines; add graph and all-ref options for branch history context.
git-model¦What is the difference between tracked and untracked files?¦Tracked paths are represented in Git's index or history. Untracked paths are not yet in the index and are not included by ordinary commits.
git-model¦What does git add -p allow you to do?¦Interactively select hunks to stage only part of a file, allowing one focused commit without staging unrelated changes.
git-branches¦Does creating a new Git branch duplicate the entire repository?¦No. It adds a lightweight reference pointing to a commit, reusing existing objects and history.
git-branches¦How do you list local and remote-tracking branches?¦git branch lists local branches; git branch -r lists remote-tracking branches, and git branch -a lists both.
git-merge¦How can you abort an in-progress merge?¦Use git merge --abort when appropriate; Git attempts to reconstruct the pre-merge state. Starting with a clean working tree reduces recovery complications.
git-rebase¦What does an interactive rebase allow?¦It can reorder, edit, squash, fixup or drop selected commits and rewrite their history. Coordinate before rewriting commits others use.
git-undo¦What is git revert useful for?¦It creates a new commit applying an inverse change, keeping the historic commit visible and avoiding non-fast-forward changes to a shared branch.
git-remotes¦How do you establish an upstream tracking branch?¦git push -u origin feature sets the upstream after a successful push, letting subsequent commands use the configured tracking relationship.
git-remotes¦Why does git pull sometimes cause a merge commit?¦Pull fetches and integrates according to configured merge/rebase behavior. Diverged histories using merge can require a merge commit.
git-github¦What is a merge squash on GitHub?¦It creates a single new commit on the target incorporating the pull request changes, without preserving each feature commit as an ancestor on that branch.
git-tools¦What is the difference between git stash pop and apply?¦Both apply stashed changes. Pop also removes the stash entry on successful application; apply preserves it for possible reuse.
git-tools¦How do you cherry-pick a single commit?¦Run git cherry-pick <commit> on the intended branch; Git applies its change as a new commit, potentially requiring conflict resolution.
linux-shell¦How do ls -a and ls -l differ?¦-a includes names beginning with a dot, while -l requests long-format details such as mode, owner, size and time.
linux-shell¦What is the difference between cp and mv?¦cp copies file contents/trees as directed. mv renames or moves paths and may copy/delete across filesystems. Check destination and overwrite behavior.
linux-permissions¦What does sudo do?¦It permits a user to execute a command as another user, often root, according to configured authorization. It does not automatically make every process run as root.
linux-pipes¦What is the difference between > and >>?¦The shell opens output redirection with truncation for > and append behavior for >>; both can create a file if permitted.
linux-pipes¦What is grep used for?¦It selects lines matching a pattern. Options can provide case-insensitive matching, line numbers, recursive input or fixed-string matching.
linux-process¦What is an environment variable?¦A named string value inherited by child processes at creation unless modified. It can configure an application without changing code.
`);
iqExpand(3,"medium",`
git-model¦Why does git show <commit> display a diff although commits are snapshots?¦Git compares the commit tree with a selected parent tree to derive a patch for presentation. Merge commits may require special diff options.
git-model¦How do author and committer differ?¦The author identifies who originally wrote the change; the committer identifies who recorded that commit. Rebase or cherry-pick can preserve authorship while changing committer data.
git-model¦Why is a Git object address content-derived?¦Git identifies objects using hashes of their type, size and content, letting identical objects share IDs and enabling integrity checks; hash algorithms depend on repository format.
git-branches¦What is a tag and how does it differ from a branch?¦A tag names a particular object, usually a release commit. Branch references normally advance as commits are made; tags are conventionally stable.
git-branches¦What does git switch - mean?¦It switches to the previous checked-out branch or commit context, much like a history shortcut. Local changes can prevent switching.
git-merge¦What is the role of a merge base?¦A best common ancestor provides a reference for three-way integration, helping identify changes relative to shared history; complex histories can have multiple bases.
git-merge¦What does --no-ff do when merging?¦It requests a merge commit even when a fast-forward would suffice, preserving a separate integration event in the history.
git-rebase¦What does git rebase --continue do?¦After a paused rebase conflict is resolved and staged, it resumes replay. Use --abort to abandon the rebase or --skip only deliberately.
git-undo¦When is git commit --amend appropriate?¦It replaces the current tip commit, optionally modifying its snapshot or message. Use primarily for unpublished work because commit identity changes.
git-undo¦What is the difference between ORIG_HEAD and the reflog?¦ORIG_HEAD is a reference written by certain history-changing operations to save a previous position. Reflogs retain a sequence of local reference updates, subject to expiry.
git-remotes¦What is a remote-tracking branch?¦A local ref such as origin/main recording the last observed remote branch state from communication. It may be stale until fetched.
git-remotes¦What does git fetch --prune do?¦It removes stale remote-tracking refs that correspond to refs deleted on the remote, according to configured refspecs; it does not merge fetched history.
git-github¦What is branch protection or a repository ruleset?¦Policies can require reviews, status checks or restrict changes to branch refs, providing shared guardrails beyond ordinary local Git commands.
git-github¦What is the purpose of an issue and linked pull request?¦An issue tracks work or defects; a pull request proposes code changes. Linking them communicates implementation context and can automate closing under configured rules.
git-tools¦How does git bisect locate a regression?¦Given known good and bad commits, it chooses candidates to narrow the range with repeated tests, approximately logarithmically in simple linear history.
git-tools¦What is a negative pattern in .gitignore?¦A pattern beginning with ! can re-include paths excluded by earlier patterns, but cannot re-include a file within an excluded parent directory without adjusting that exclusion.
linux-shell¦What is a symbolic link?¦A filesystem object containing a path to another object. It can cross filesystems and become dangling if its target path disappears.
linux-permissions¦What does execute permission on a directory mean?¦It permits searching/traversing the directory and accessing named entries when other permissions allow. Listing names requires read permission.
linux-pipes¦What are stdin, stdout and stderr?¦Standard file descriptors 0, 1 and 2 typically represent input, normal output and diagnostic output; a shell can redirect each independently.
linux-process¦How do foreground and background shell jobs differ?¦A foreground job interacts with the terminal and normally occupies the shell until completion. A background job allows the shell to accept further commands.
`);
iqExpand(3,"underrated",`
git-model¦Why should commits be small and logically coherent?¦They make reviews, rollback, testing and bisect more effective. A large mixed commit obscures causality and makes partial integration harder.
git-model¦Why might git commit report nothing to commit even after editing files?¦The index may match HEAD because edits are unstaged, ignored or outside the repository; inspect git status and staged diff before deciding.
git-model¦Does Git store an incremental patch as the definition of each commit?¦A commit references a snapshot tree. Git may optimize pack storage using deltas, and diff computes changes between snapshots; those are distinct concepts.
git-branches¦Why is work in detached HEAD easy to lose track of?¦New commits are not automatically attached to a named branch. Create a branch at the desired commit before switching away, or recover via the reflog while available.
git-branches¦Can you delete a local branch without deleting its remote equivalent?¦Yes. Local branch deletion affects a local reference. Deleting a remote branch requires an explicit push/delete action and appropriate permission.
git-merge¦Why should you inspect conflict resolution rather than blindly choosing ours or theirs?¦Both sides may contain necessary changes. A successful textual resolution can still break semantics; review, compile and test the integrated result.
git-rebase¦Why do ours/theirs labels become confusing during a rebase?¦During replay, ours typically means the rebased series including upstream, and theirs means the commit being replayed. Inspect actual diffs rather than relying on labels.
git-undo¦Why is git reset --hard risky even on a private branch?¦It replaces tracked working-tree and index state and can discard uncommitted tracked edits. Reflog recovers prior commits, not arbitrary uncommitted contents.
git-undo¦What can git restore --staged file preserve?¦It normally resets the staged version toward HEAD without changing the working file, so you can revise what the next commit includes.
git-remotes¦Why fetch before comparing your branch against origin/main?¦Remote-tracking refs only reflect last known remote state. Fetch updates them so the comparison uses current observed history, without merging automatically.
git-remotes¦Why does --force-with-lease reduce risk compared with --force?¦It checks the remote target against an expected value before replacing it. It is not a blanket guarantee, especially if background fetch updates expectations.
git-github¦Why should a PR include a description and test evidence, not just commits?¦Reviewers need purpose, behavior changes, risks and validation context. Evidence enables useful feedback without reconstructing intent from code alone.
git-github¦Can passing CI prove a change has no bug?¦No. CI only checks configured tests and tasks against particular conditions. Uncovered behavior, flaky tests and production differences can still cause failures.
git-tools¦How do you stop tracking a generated file but retain its local copy?¦Use git rm --cached file and add an appropriate ignore rule, then commit the index change. Earlier commits still retain old content.
git-tools¦What does git clean -n do?¦It previews untracked-file deletion without deleting. Review carefully before a real clean; ignored and directory handling depends on flags.
linux-shell¦Why quote variables and filenames in shell commands?¦Unquoted expansion can split values into words and expand glob patterns. Consistent quoting preserves spaces and special characters in path arguments.
linux-permissions¦Why is chmod 777 not a reasonable default fix for a permission problem?¦It grants excessive permissions to everyone and may expose data or allow modification. Identify the intended owner/group and minimum required permission.
linux-pipes¦Why does command > output 2>&1 differ from command 2>&1 > output?¦Redirections are applied left to right. The first directs both streams to output; the second duplicates stderr to the original stdout before changing stdout.
linux-process¦Does exporting a variable change the environment of already-running child processes?¦No. Export marks it for inheritance by subsequently launched children; existing processes maintain their own environment unless they implement a separate configuration mechanism.
linux-process¦Why try SIGTERM before SIGKILL for stopping a service?¦SIGTERM can be handled for orderly cleanup. SIGKILL cannot be caught or handled and can interrupt writes or other important shutdown work.
`);
iqExpand(3,"unique",`
git-model¦You edited config and a feature together but only want the feature committed. What do you do?¦Inspect git status/diff, stage only desired files or hunks with git add -p, review git diff --staged and commit the selected snapshot.
git-model¦The working tree contains v3, index v2 and HEAD v1. What will committing record?¦v2. Commit uses the staged snapshot; v3 remains unstaged unless explicitly staged or included via a different commit option.
git-branches¦You accidentally worked on main, but have not committed. How can you move the work to a feature branch?¦If the new branch starts at the same commit, git switch -c feature generally retains your edits; check status and stage on the new branch.
git-branches¦You made commits in detached HEAD. How do you preserve them?¦Create a branch at the current commit with git switch -c rescue. If already switched, inspect reflog and create a reference at the recovered commit.
git-merge¦Two contributors edit different methods in one file. Must a merge conflict occur?¦Not necessarily. Git can often combine non-overlapping textual changes. Even a clean merge requires tests to detect semantic interactions.
git-merge¦Your merge conflict involves a generated lockfile. How do you resolve it?¦Resolve intended source dependency changes first, then regenerate the lockfile using the project's supported tool/version and verify reproducible installation.
git-rebase¦Your local feature diverged from main but nobody else uses feature. How do you update it linearly?¦Fetch upstream, rebase feature onto the updated main reference, resolve conflicts, test results and push with appropriate safeguards if needed.
git-rebase¦Rebase conflict resolution got worse and you want your pre-rebase work back. What is the first command to consider?¦git rebase --abort during an in-progress rebase returns to the original state when possible. Afterwards inspect status and history rather than blindly resetting.
git-undo¦You pushed a defective commit to a shared branch. How do you reverse it safely?¦Create a revert commit, test the reversal and push through the normal shared workflow. Coordinate if other code depends on the change.
git-undo¦You accidentally reset your branch to the wrong commit. How do you recover?¦Inspect git reflog, locate the original tip, create a temporary recovery branch pointing there, and verify before moving any existing refs.
git-remotes¦You push a new feature branch but cannot pull with no arguments. What do you check?¦Inspect branch tracking using git branch -vv and configure an upstream if needed; choose the correct remote and branch rather than pulling an unintended branch.
git-remotes¦Your fork is behind the original project. How do you synchronize it?¦Configure an upstream remote, fetch upstream, integrate the desired upstream branch into the fork branch and push to the fork if appropriate.
git-github¦A PR review requests a small correction after approval. How do you update it?¦Commit the correction on the same source branch and push it, explain the change and rerun checks or obtain updated review as required.
git-github¦A review suggests changes to a 1,000-line formatting-only diff. How can you help the reviewer?¦Separate formatting from functional changes into appropriate commits or PRs, configure consistent formatters and identify the behavior-changing portion clearly.
git-tools¦A regression appeared somewhere in 80 commits and can be tested automatically. What tool helps?¦Use git bisect with known good/bad commits and git bisect run with a reliable test command, then inspect the candidate and reset bisect state.
git-tools¦You need a bugfix from a feature branch but not its other work. How can you bring it into a release branch?¦Cherry-pick the specific self-contained fix commit, resolve any dependencies or conflicts, run release tests and document the origin.
linux-shell¦Your script fails after being run from another directory. How can you make path handling predictable?¦Resolve inputs relative to an explicit project root or script directory, quote paths and avoid assuming the caller's current working directory.
linux-permissions¦The app can read a file but cannot create another file in the same folder. Why?¦Creating a directory entry requires write and execute access to the directory, regardless of the existing file's read permission.
linux-pipes¦How do you count ERROR lines in application.log without opening an editor?¦Use grep -c 'ERROR' application.log to count matching lines, or grep with wc -l. Confirm the pattern represents the desired error format.
linux-process¦A shell background Java process exits when you close your terminal. How could you run it as a managed service?¦Use a process supervisor such as systemd or the deployment platform rather than relying on an interactive terminal, with configured logs and graceful shutdown.
`);
iqExpand(3,"new",`
git-model¦What is Git's object database and why do packfiles exist?¦It stores Git objects by ID. Packfiles compress many objects and can use deltas to reduce storage and transfer size.
git-model¦What is git maintenance intended to do?¦It schedules or runs repository housekeeping such as commit-graph updates and incremental packing. It can improve performance for large repositories.
git-model¦What is git sparse-checkout?¦It restricts the working tree to a chosen subset of tracked paths. It is useful in large repositories but differs from excluding objects from download.
git-branches¦What is a signed Git tag useful for?¦It cryptographically signs a tag object so recipients can verify its asserted signer and integrity against a trusted key. Signing does not prove code quality.
git-branches¦What is a commit graph file in Git?¦An auxiliary acceleration structure containing commit relationship information, used to speed history traversal without replacing the actual object database.
git-merge¦What is git merge --squash?¦It prepares an integrated snapshot without recording a normal merge commit or its parent relationship; a subsequent commit can record one combined change.
git-rebase¦What is git autosquash?¦Interactive rebase with --autosquash can reposition specially named fixup/squash commits next to their target and mark actions for combining them.
git-undo¦What is git reset --keep intended to preserve?¦It moves toward a target commit while protecting certain local working-tree changes by aborting if they would be overwritten. Inspect status and documentation first.
git-remotes¦What is a shallow clone?¦A clone with limited commit history, commonly using --depth. It saves transfer but may limit history operations until more ancestry is fetched.
git-remotes¦What is a partial clone?¦It uses filters to omit selected objects initially, obtaining promised objects from a capable remote as needed. It differs from shallow ancestry.
git-github¦What is a pull request draft useful for?¦It communicates work in progress before requesting full review, allowing early feedback and checks while clearly indicating the PR is not ready to merge.
git-github¦What is CODEOWNERS used for?¦It maps repository paths to owners that can be requested for review. Enforcement depends on branch/ruleset configuration, not the file alone.
git-github¦What is a merge queue designed to prevent?¦It tests ordered candidate changes against an updated target and other queued changes, reducing cases where individually passing changes break in combination.
git-github¦Why use CI build artifacts rather than rebuilding from an unverified local tree?¦Artifacts from a controlled tested commit improve reproducibility and traceability. Preserve hashes, provenance and configuration; protect artifact storage and deployment permissions.
git-tools¦What is Git LFS designed for?¦It stores small pointer files in Git while transferring large content through a separate storage service. Collaborators need appropriate LFS access and tooling.
git-tools¦How does a git submodule represent an external repository?¦The parent records a specific child commit as a gitlink and configuration for its location. Updating or initializing child content is a separate operation.
linux-shell¦What is a bind mount used for in a container workflow?¦It exposes an existing host path at another mount point, allowing shared source or configuration; permissions and host modification risks must be considered.
linux-permissions¦What are POSIX access control lists?¦ACLs can express additional permissions for named users/groups beyond owner-group-other mode bits, subject to filesystem and mask behavior.
linux-pipes¦What is tee useful for in an engineering workflow?¦It copies standard input to standard output and one or more files, letting you watch command output while keeping a log.
linux-process¦What is a systemd timer?¦A timer unit schedules activation of a service using calendar or monotonic timing rules. Inspect unit status and logs to confirm executions.
`);
