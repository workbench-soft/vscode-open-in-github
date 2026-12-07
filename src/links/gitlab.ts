import { HostLinks, pageLink } from "./host-links";

/** GitLab writes a line range as `#L10-20`. History takes the GitHub path. */
export const gitlabLinks: HostLinks = {
  file: (target) =>
    target.directory ? pageLink("tree")(target) : pageLink("blob", "-")(target),
  blame: pageLink("blame", "-"),
  history: pageLink("commits"),
};
