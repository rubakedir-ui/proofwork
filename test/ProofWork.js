import { expect } from "chai";
import { network } from "hardhat";
import { AbiCoder, keccak256, getAddress, ZeroAddress, ZeroHash } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

function computeContributionHash(payload) {
  return keccak256(
    abiCoder.encode(
      ["string", "string", "address", "string", "string", "string", "string"],
      [
        String(payload.contributionId).trim(),
        String(payload.projectId).trim(),
        getAddress(payload.contributorWallet.trim().toLowerCase()),
        String(payload.title).trim(),
        String(payload.description).trim(),
        String(payload.category).trim(),
        String(payload.evidenceUrl || "").trim(),
      ]
    )
  );
}

describe("ProofWork Smart Contract", function () {
  let ethers;
  let proofWork;
  let creator;
  let member;
  let outsider;

  beforeEach(async function () {
    const connection = await network.create();
    ethers = connection.ethers;
    [creator, member, outsider] = await ethers.getSigners();
    proofWork = await ethers.deployContract("ProofWork");
    await proofWork.waitForDeployment();
  });

  describe("Project Creation", function () {
    it("should create a project, set creator as member, and emit events", async function () {
      const projectId = "proj-uni-001";

      const tx = await proofWork.connect(creator).createProject(projectId);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt.blockNumber);

      await expect(tx)
        .to.emit(proofWork, "ProjectCreated")
        .withArgs(keccak256(Buffer.from(projectId)), projectId, creator.address, block.timestamp);

      const [id, owner, createdAt, memberCount] = await proofWork.getProject(projectId);
      expect(id).to.equal(projectId);
      expect(owner).to.equal(creator.address);
      expect(createdAt).to.equal(block.timestamp);
      expect(memberCount).to.equal(1n);
      expect(await proofWork.isProjectMember(projectId, creator.address)).to.equal(true);
      expect(await proofWork.isProjectMember(projectId, outsider.address)).to.equal(false);
      expect(await proofWork.getProjectCount()).to.equal(1n);
    });

    it("should reject empty project IDs", async function () {
      await expect(
        proofWork.connect(creator).createProject("")
      ).to.be.revertedWithCustomError(proofWork, "EmptyProjectId");
    });

    it("should reject duplicate project IDs", async function () {
      await proofWork.connect(creator).createProject("proj-dup");
      await expect(
        proofWork.connect(member).createProject("proj-dup")
      ).to.be.revertedWithCustomError(proofWork, "ProjectAlreadyExists");
    });
  });

  describe("Team Member Management", function () {
    const projectId = "proj-team-001";

    beforeEach(async function () {
      await proofWork.connect(creator).createProject(projectId);
    });

    it("should allow the project creator to add a team member", async function () {
      await expect(proofWork.connect(creator).addProjectMember(projectId, member.address))
        .to.emit(proofWork, "MemberAdded");

      expect(await proofWork.isProjectMember(projectId, member.address)).to.equal(true);
      const members = await proofWork.getProjectMembers(projectId);
      expect(members).to.deep.equal([creator.address, member.address]);
    });

    it("should reject unauthorized users trying to add team members", async function () {
      await expect(
        proofWork.connect(outsider).addProjectMember(projectId, member.address)
      ).to.be.revertedWithCustomError(proofWork, "NotProjectCreator");
    });

    it("should reject adding zero address or duplicate members", async function () {
      await expect(
        proofWork.connect(creator).addProjectMember(projectId, ZeroAddress)
      ).to.be.revertedWithCustomError(proofWork, "InvalidAddress");

      await proofWork.connect(creator).addProjectMember(projectId, member.address);
      await expect(
        proofWork.connect(creator).addProjectMember(projectId, member.address)
      ).to.be.revertedWithCustomError(proofWork, "MemberAlreadyExists");
    });

    it("should reject operations on invalid project IDs", async function () {
      await expect(
        proofWork.connect(creator).addProjectMember("non-existent", member.address)
      ).to.be.revertedWithCustomError(proofWork, "ProjectNotFound");

      await expect(proofWork.getProject("non-existent")).to.be.revertedWithCustomError(
        proofWork,
        "ProjectNotFound"
      );

      await expect(
        proofWork.isProjectMember("non-existent", creator.address)
      ).to.be.revertedWithCustomError(proofWork, "ProjectNotFound");
    });
  });

  describe("Contribution Recording & Verification", function () {
    const projectId = "proj-ums-001";
    let baseContribution;
    let contentHash;

    beforeEach(async function () {
      await proofWork.connect(creator).createProject(projectId);
      await proofWork.connect(creator).addProjectMember(projectId, member.address);

      baseContribution = {
        contributionId: "contrib-001",
        projectId,
        contributorWallet: member.address,
        title: "Student Registration Module",
        description: "Implemented the student registration API and connected it to the frontend.",
        category: "Backend Development",
        evidenceUrl: "https://github.com/example/ums/pull/12",
      };
      contentHash = computeContributionHash(baseContribution);
    });

    it("should allow an authorized member to record a contribution", async function () {
      const tx = await proofWork
        .connect(member)
        .recordContribution(baseContribution.contributionId, projectId, contentHash);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt.blockNumber);

      await expect(tx)
        .to.emit(proofWork, "ContributionRecorded")
        .withArgs(
          keccak256(Buffer.from(baseContribution.contributionId)),
          baseContribution.contributionId,
          projectId,
          member.address,
          contentHash,
          block.timestamp
        );

      const [id, pId, contributor, storedHash, timestamp] = await proofWork.getContribution(
        baseContribution.contributionId
      );
      expect(id).to.equal(baseContribution.contributionId);
      expect(pId).to.equal(projectId);
      expect(contributor).to.equal(member.address);
      expect(storedHash).to.equal(contentHash);
      expect(timestamp).to.equal(block.timestamp);
      expect(await proofWork.getContributionCount()).to.equal(1n);
    });

    it("should reject unauthorized contribution submissions", async function () {
      await expect(
        proofWork
          .connect(outsider)
          .recordContribution("contrib-unauth", projectId, contentHash)
      ).to.be.revertedWithCustomError(proofWork, "NotProjectMember");
    });

    it("should reject contributions with invalid project IDs or zero hash", async function () {
      await expect(
        proofWork.connect(member).recordContribution("contrib-bad-proj", "missing-proj", contentHash)
      ).to.be.revertedWithCustomError(proofWork, "ProjectNotFound");

      await expect(
        proofWork.connect(member).recordContribution("contrib-zero", projectId, ZeroHash)
      ).to.be.revertedWithCustomError(proofWork, "InvalidContentHash");
    });

    it("should reject duplicate contribution IDs so hashes cannot be overwritten", async function () {
      await proofWork
        .connect(member)
        .recordContribution(baseContribution.contributionId, projectId, contentHash);

      const alteredHash = computeContributionHash({
        ...baseContribution,
        title: "Tampered Title",
      });

      await expect(
        proofWork
          .connect(creator)
          .recordContribution(baseContribution.contributionId, projectId, alteredHash)
      ).to.be.revertedWithCustomError(proofWork, "ContributionAlreadyExists");

      // Original hash must remain intact
      expect(
        await proofWork.verifyContribution(baseContribution.contributionId, contentHash)
      ).to.equal(true);
    });

    it("should accurately verify matching hashes and reject modified metadata hashes", async function () {
      await proofWork
        .connect(member)
        .recordContribution(baseContribution.contributionId, projectId, contentHash);

      // Matching hash -> true
      expect(
        await proofWork.verifyContribution(baseContribution.contributionId, contentHash)
      ).to.equal(true);

      // Modified description -> false
      const tamperedDescHash = computeContributionHash({
        ...baseContribution,
        description: "Implemented everything by myself.",
      });
      expect(
        await proofWork.verifyContribution(baseContribution.contributionId, tamperedDescHash)
      ).to.equal(false);

      // Non-existent contribution -> false
      expect(
        await proofWork.verifyContribution("does-not-exist", contentHash)
      ).to.equal(false);

      // Zero hash -> false
      expect(
        await proofWork.verifyContribution(baseContribution.contributionId, ZeroHash)
      ).to.equal(false);
    });

    it("should revert getContribution for non-existent contribution ID", async function () {
      await expect(
        proofWork.getContribution("non-existent-contrib")
      ).to.be.revertedWithCustomError(proofWork, "ContributionNotFound");
    });
  });
});
