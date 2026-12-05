
export const WORKFLOW_STAGES = [
    "Filtering",
    "Selecting",
    "Editing",
    "Retouching",
    "Album",
    "Enlargement",
    "Video",
    "Ready to Deliver",
    "Done & Dusted"
];

const AUTO_STAGES = WORKFLOW_STAGES.slice(0, 4);

const TASK_STAGE_MAP = {
    "filter": "Filtering",
    "filtering": "Filtering",
    "photo filtering": "Filtering",

    "selector": "Selecting",
    "selecting": "Selecting",
    "selection": "Selecting",
    "photo selection": "Selecting",
    "photo selecting": "Selecting",

    "editor": "Editing",
    "editing": "Editing",
    "photo editing": "Editing",

    "retoucher": "Retouching",
    "retouch": "Retouching",
    "retouching": "Retouching",
    "photo retouching": "Retouching"
};

export function getTaskStage(typeName) {
    return TASK_STAGE_MAP[
        String(typeName || "").trim().toLowerCase()
    ] || null;
}

function conflict(message) {
    const error = new Error(message);
    error.httpStatus = 409;
    throw error;
}


export async function getCoreStages(db, projectId) {

    const result = await db.query(
        `SELECT
            t.task_id,
            t.status,
            tt.type_name
         FROM tasks t
         LEFT JOIN task_types tt
            ON t.task_type_id = tt.task_type_id
         WHERE t.project_id = $1`,
        [projectId]
    );

    return AUTO_STAGES.map(stage => {

        const tasks = result.rows.filter(
            task => getTaskStage(task.type_name) === stage
        );

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.status === "Completed"
        ).length;

        let status = "Pending";

        if (total > 0 && completed === total) {
            status = "Completed";
        } else if (
            tasks.some(
                task =>
                    task.status === "In Progress" ||
                    task.status === "Completed"
            )
        ) {
            status = "In Progress";
        }

        return {
            stage,
            status,
            total_tasks: total,
            completed_tasks: completed
        };
    });
}
function getIncompletePrerequisite(stages, taskType) {
    const stage = getTaskStage(taskType);

    if (!stage) return null;

    const stageIndex = AUTO_STAGES.indexOf(stage);

    return stages
        .slice(0, stageIndex)
        .find(item => item.status !== "Completed") || null;
}

export async function getTaskBlockingInfo(db, tasks) {
    const projectStages = new Map();

    const projectIds = [...new Set(
        tasks
            .filter(task =>
                task.status === "Not Started" &&
                getTaskStage(task.task_type)
            )
            .map(task => task.project_id)
    )];

    for (const projectId of projectIds) {
        projectStages.set(
            projectId,
            await getCoreStages(db, projectId)
        );
    }

    return tasks.map(task => {
        const stages = projectStages.get(task.project_id);

        const incompleteStage =
            task.status === "Not Started" && stages
                ? getIncompletePrerequisite(stages, task.task_type)
                : null;

        return {
            ...task,
            is_blocked: Boolean(incompleteStage),
            blocked_reason: incompleteStage
                ? `Waiting for ${incompleteStage.stage}`
                : null
        };
    });
}

export async function assertCorePrerequisites(
    db,
    projectId,
    taskType
) {
    if (!getTaskStage(taskType)) return;

    const stages = await getCoreStages(db, projectId);

    const incompleteStage = getIncompletePrerequisite(
        stages,
        taskType
    );

    if (incompleteStage) {
        conflict(
            `Complete ${incompleteStage.stage} first.`
        );
    }
}
export function assertTaskCanBeAdded(
    currentStage,
    taskType
) {

    if (
        currentStage === "Ready to Deliver" ||
        currentStage === "Done & Dusted"
    ) {
        conflict(
            "New tasks cannot be assigned during final delivery."
        );
    }

    const stage = getTaskStage(taskType);

    if (!stage) return;

    const currentIndex =
        WORKFLOW_STAGES.indexOf(currentStage);

    const taskIndex =
        WORKFLOW_STAGES.indexOf(stage);

    if (currentIndex >= 0 && taskIndex < currentIndex) {
        conflict(
            `${stage} has already been passed.`
        );
    }
}

export async function syncProjectStage(db, projectId) {

    const result = await db.query(
        `SELECT current_stage
         FROM projects
         WHERE project_id = $1
         FOR UPDATE`,
        [projectId]
    );

    if (!result.rows.length) {
        conflict("Project not found.");
    }

    const currentStage = result.rows[0].current_stage;

  
    if (
        WORKFLOW_STAGES.indexOf(currentStage) >= 4
    ) {
        return currentStage;
    }

    const stages = await getCoreStages(db, projectId);

    const nextStage = stages.find(
        stage => stage.status !== "Completed"
    );

    const stageName = nextStage
        ? nextStage.stage
        : "Album";

    await db.query(
        `UPDATE projects
         SET current_stage = $1
         WHERE project_id = $2`,
        [stageName, projectId]
    );

    return stageName;
}


export async function getProjectWorkflow(db, projectId) {

    const result = await db.query(
        `SELECT project_id, project_code, current_stage
         FROM projects
         WHERE project_id = $1`,
        [projectId]
    );

    if (!result.rows.length) {
        return null;
    }

    const project = result.rows[0];

    const stages = await getCoreStages(db, projectId);

    const completed = stages.filter(
        stage => stage.status === "Completed"
    ).length;

   
const verificationResult = await db.query(
    `SELECT
        v.*,
        u.user_name AS verified_by
     FROM project_stage_verifications v
     LEFT JOIN users u
        ON v.verified_by_user_id = u.user_id
     WHERE v.project_id = $1`,
    [projectId]
);

const verifications = verificationResult.rows;

const readyVerified = verifications.some(
    item =>
        item.stage_name === "Ready to Deliver" &&
        item.verification_status === "Completed"
);

const manualStages = WORKFLOW_STAGES
    .slice(4)
    .map(stage => {

        const verification = verifications.find(
            item => item.stage_name === stage
        );

        const awaitingVerification =
            stage === project.current_stage ||
            (
                stage === "Done & Dusted" &&
                project.current_stage === "Ready to Deliver" &&
                readyVerified
            );

        return {
            stage,

            status: verification
                ? verification.verification_status
                : awaitingVerification
                    ? "Awaiting Verification"
                    : "Not Verified",

            controlled_by: "Manager",

            verification: verification || null
        };
    });

    return {
        project_id: project.project_id,
        project_code: project.project_code,
        current_stage: project.current_stage,

        automatic_progress: Math.round(
            completed / AUTO_STAGES.length * 100
        ),

        stages: [
            ...stages.map(stage => ({
                ...stage,
                controlled_by: "Staff"
            })),
            ...manualStages
        ]
    };
}
