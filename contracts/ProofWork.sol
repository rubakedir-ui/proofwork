// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title ProofWork
 * @notice Registers immutable cryptographic proofs of group project contributions.
 *         Off-chain metadata (titles, descriptions, evidence URLs) lives in MongoDB.
 *         This contract stores only project ownership, membership, and keccak256 hashes.
 */
contract ProofWork {
    struct Project {
        string projectId;
        address creator;
        uint256 createdAt;
        bool exists;
    }

    struct Contribution {
        string contributionId;
        string projectId;
        address contributor;
        bytes32 contentHash;
        uint256 timestamp;
        bool exists;
    }

    // State storage
    mapping(string => Project) private projects;
    mapping(string => mapping(address => bool)) private projectMembers;
    mapping(string => address[]) private projectMemberList;
    mapping(string => Contribution) private contributions;

    string[] private projectIds;
    string[] private contributionIds;

    // Events for transparent off-chain indexing and auditing
    event ProjectCreated(
        bytes32 indexed projectIdHash,
        string projectId,
        address indexed creator,
        uint256 createdAt
    );

    event MemberAdded(
        bytes32 indexed projectIdHash,
        string projectId,
        address indexed member,
        address indexed addedBy,
        uint256 addedAt
    );

    event ContributionRecorded(
        bytes32 indexed contributionIdHash,
        string contributionId,
        string projectId,
        address indexed contributor,
        bytes32 contentHash,
        uint256 timestamp
    );

    // Custom errors for clear, gas-efficient reverts
    error EmptyProjectId();
    error EmptyContributionId();
    error InvalidAddress();
    error InvalidContentHash();
    error ProjectAlreadyExists(string projectId);
    error ProjectNotFound(string projectId);
    error NotProjectCreator(string projectId, address caller);
    error NotProjectMember(string projectId, address caller);
    error MemberAlreadyExists(string projectId, address member);
    error ContributionAlreadyExists(string contributionId);
    error ContributionNotFound(string contributionId);

    modifier projectMustExist(string calldata projectId) {
        if (!projects[projectId].exists) {
            revert ProjectNotFound(projectId);
        }
        _;
    }

    modifier onlyProjectCreator(string calldata projectId) {
        if (!projects[projectId].exists) {
            revert ProjectNotFound(projectId);
        }
        if (projects[projectId].creator != msg.sender) {
            revert NotProjectCreator(projectId, msg.sender);
        }
        _;
    }

    /**
     * @notice Creates a new project on-chain. The caller becomes the creator and first member.
     * @param projectId Unique project identifier (matching the off-chain database ID).
     */
    function createProject(string calldata projectId) external {
        if (bytes(projectId).length == 0) {
            revert EmptyProjectId();
        }
        if (projects[projectId].exists) {
            revert ProjectAlreadyExists(projectId);
        }

        uint256 nowTs = block.timestamp;

        projects[projectId] = Project({
            projectId: projectId,
            creator: msg.sender,
            createdAt: nowTs,
            exists: true
        });

        // Creator is automatically authorized to submit contributions
        projectMembers[projectId][msg.sender] = true;
        projectMemberList[projectId].push(msg.sender);
        projectIds.push(projectId);

        emit ProjectCreated(keccak256(bytes(projectId)), projectId, msg.sender, nowTs);
        emit MemberAdded(keccak256(bytes(projectId)), projectId, msg.sender, msg.sender, nowTs);
    }

    /**
     * @notice Adds a new authorized team member to a project.
     *         Only the project creator can call this function.
     * @param projectId Unique project identifier.
     * @param member Wallet address of the new team member.
     */
    function addProjectMember(
        string calldata projectId,
        address member
    ) external onlyProjectCreator(projectId) {
        if (member == address(0)) {
            revert InvalidAddress();
        }
        if (projectMembers[projectId][member]) {
            revert MemberAlreadyExists(projectId, member);
        }

        projectMembers[projectId][member] = true;
        projectMemberList[projectId].push(member);

        emit MemberAdded(
            keccak256(bytes(projectId)),
            projectId,
            member,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @notice Records an immutable cryptographic proof for a contribution.
     *         Only authorized project members can submit contributions.
     *         Once recorded, a contribution hash can never be overwritten.
     * @param contributionId Unique contribution identifier.
     * @param projectId Project this contribution belongs to.
     * @param contentHash Deterministic keccak256 hash of normalized contribution metadata.
     */
    function recordContribution(
        string calldata contributionId,
        string calldata projectId,
        bytes32 contentHash
    ) external projectMustExist(projectId) {
        if (bytes(contributionId).length == 0) {
            revert EmptyContributionId();
        }
        if (contentHash == bytes32(0)) {
            revert InvalidContentHash();
        }
        if (!projectMembers[projectId][msg.sender]) {
            revert NotProjectMember(projectId, msg.sender);
        }
        if (contributions[contributionId].exists) {
            revert ContributionAlreadyExists(contributionId);
        }

        uint256 nowTs = block.timestamp;

        contributions[contributionId] = Contribution({
            contributionId: contributionId,
            projectId: projectId,
            contributor: msg.sender,
            contentHash: contentHash,
            timestamp: nowTs,
            exists: true
        });

        contributionIds.push(contributionId);

        emit ContributionRecorded(
            keccak256(bytes(contributionId)),
            contributionId,
            projectId,
            msg.sender,
            contentHash,
            nowTs
        );
    }

    /**
     * @notice Returns on-chain metadata for a project.
     */
    function getProject(
        string calldata projectId
    )
        external
        view
        projectMustExist(projectId)
        returns (
            string memory id,
            address creator,
            uint256 createdAt,
            uint256 memberCount
        )
    {
        Project storage p = projects[projectId];
        return (
            p.projectId,
            p.creator,
            p.createdAt,
            projectMemberList[projectId].length
        );
    }

    /**
     * @notice Returns all member addresses for a given project.
     */
    function getProjectMembers(
        string calldata projectId
    ) external view projectMustExist(projectId) returns (address[] memory) {
        return projectMemberList[projectId];
    }

    /**
     * @notice Returns on-chain proof data for a contribution.
     */
    function getContribution(
        string calldata contributionId
    )
        external
        view
        returns (
            string memory id,
            string memory projectId,
            address contributor,
            bytes32 contentHash,
            uint256 timestamp
        )
    {
        if (!contributions[contributionId].exists) {
            revert ContributionNotFound(contributionId);
        }

        Contribution storage c = contributions[contributionId];
        return (c.contributionId, c.projectId, c.contributor, c.contentHash, c.timestamp);
    }

    /**
     * @notice Checks whether a wallet address is an authorized member of a project.
     */
    function isProjectMember(
        string calldata projectId,
        address account
    ) external view projectMustExist(projectId) returns (bool) {
        return projectMembers[projectId][account];
    }

    /**
     * @notice Publicly verifies whether a recalculated hash matches the immutable on-chain proof.
     * @return True if the contribution exists and its stored hash exactly matches contentHash.
     */
    function verifyContribution(
        string calldata contributionId,
        bytes32 contentHash
    ) external view returns (bool) {
        Contribution storage c = contributions[contributionId];
        if (!c.exists || contentHash == bytes32(0)) {
            return false;
        }
        return c.contentHash == contentHash;
    }

    /**
     * @notice Returns the total number of registered projects.
     */
    function getProjectCount() external view returns (uint256) {
        return projectIds.length;
    }

    /**
     * @notice Returns the total number of recorded contributions.
     */
    function getContributionCount() external view returns (uint256) {
        return contributionIds.length;
    }
}
