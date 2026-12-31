import { describe, expect, it } from "vitest";
import { EffectConfig, OperatorConfig } from "../schema";
import { OPERATOR_TYPES } from "../schema/operators";
import { formatOperatorConfigs } from "./formatOperatorConfigs";

const effect = (guid: string, type = "fragment"): EffectConfig =>
  ({
    guid,
    type,
    schemaId: "schema",
    outputValueType: "vec4",
    inputMapping: {},
    outputMapping: {},
  }) as EffectConfig;

const splitOperator = (
  guid: string,
  nestedEffectIds: string[],
): OperatorConfig =>
  ({
    guid,
    schemaId: OPERATOR_TYPES.SPLIT_VALUE,
    type: "fragment",
    inputMapping: {},
    outputMapping: Object.fromEntries(
      nestedEffectIds.map((effectId, index) => [
        effectId,
        {
          itemId: effectId,
          nodeType: "shaderEffect",
          parentId: effectId,
          parentType: "shaderEffect",
          sourceId: guid,
          sourceKey: `split${index + 1}`,
          sourceType: "operator",
        },
      ]),
    ),
  }) as OperatorConfig;

const operatorIds = (operatorConfigs: OperatorConfig[]) =>
  operatorConfigs.map((operator) => operator.guid);

describe("formatOperatorConfigs", () => {
  it("places a split operator after a preceding standalone effect", () => {
    const phantomStar = effect("phantom-star");
    const split1 = effect("split-1");
    const split2 = effect("split-2");
    const split3 = effect("split-3");
    const split = splitOperator("split-operator", [
      split1.guid,
      split2.guid,
      split3.guid,
    ]);

    const { operatorConfigs } = formatOperatorConfigs(
      [phantomStar, split1, split2, split3],
      [],
      [split],
    );

    expect(operatorIds(operatorConfigs)).toEqual([
      phantomStar.guid,
      split.guid,
    ]);
    expect(operatorConfigs[0].schemaId).toBe(OPERATOR_TYPES.DEFAULT);
    expect(operatorConfigs[1].effects?.map((item) => item.guid)).toEqual([
      split1.guid,
      split2.guid,
      split3.guid,
    ]);
  });

  it("keeps a split operator first when its nested effects come first", () => {
    const split1 = effect("split-1");
    const split2 = effect("split-2");
    const later = effect("later-effect");
    const split = splitOperator("split-operator", [split1.guid, split2.guid]);

    const { operatorConfigs } = formatOperatorConfigs(
      [split1, split2, later],
      [],
      [split],
    );

    expect(operatorIds(operatorConfigs)).toEqual([split.guid, later.guid]);
  });

  it("places a split operator between two standalone effects", () => {
    const before = effect("before");
    const split1 = effect("split-1");
    const split2 = effect("split-2");
    const after = effect("after");
    const split = splitOperator("split-operator", [split1.guid, split2.guid]);

    const { operatorConfigs } = formatOperatorConfigs(
      [before, split1, split2, after],
      [],
      [split],
    );

    expect(operatorIds(operatorConfigs)).toEqual([
      before.guid,
      split.guid,
      after.guid,
    ]);
  });

  it("appends operators that have no nested shader effects", () => {
    const standalone = effect("standalone");
    const disconnected = splitOperator("disconnected-operator", []);

    const { operatorConfigs } = formatOperatorConfigs(
      [standalone],
      [],
      [disconnected],
    );

    expect(operatorIds(operatorConfigs)).toEqual([
      standalone.guid,
      disconnected.guid,
    ]);
  });
});
