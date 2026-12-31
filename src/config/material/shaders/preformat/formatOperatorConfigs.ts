import { EffectConfig, OPERATOR_TYPES, OperatorConfig } from "../schema";

const createDefaultOperator = (effect: EffectConfig): OperatorConfig =>
  ({
    guid: effect.guid,
    schemaId: OPERATOR_TYPES.DEFAULT,
    effects: [effect],
    outputMapping: {},
    inputMapping: {},
    type: effect.type,
  }) as OperatorConfig;

export const formatOperatorConfigs = (
  shaderEffectsConfigs: EffectConfig[],
  functionConfigs: EffectConfig[],
  operatorConfigs: OperatorConfig[],
) => {
  const includedShaderEffects = new Set<string>();
  const includedFunctionConfigs = new Set<string>();
  const v2OperatorConfigs = operatorConfigs.map((config) => {
    const outputIds = Object.values(config.outputMapping ?? {}).map(
      (mapping) => mapping.itemId,
    );
    const shaderEffects = shaderEffectsConfigs.filter((effect) => {
      return outputIds.includes(effect.guid);
    });
    const shaderFunctions = functionConfigs.filter((functionConfig) => {
      return outputIds.includes(functionConfig.guid);
    });
    shaderFunctions.forEach((functionConfig) => {
      includedFunctionConfigs.add(functionConfig.guid);
    });
    shaderEffects.forEach((effect) => {
      includedShaderEffects.add(effect.guid);
    });
    const type = config.type || shaderFunctions[0]?.type;
    return { ...config, effects: [...shaderEffects, ...shaderFunctions], type };
  });

  const operatorByEffectId = new Map<string, OperatorConfig>();
  v2OperatorConfigs.forEach((operator) => {
    operator.effects?.forEach((effect) => {
      const isShaderEffect = shaderEffectsConfigs.some(
        (shaderEffect) => shaderEffect.guid === effect.guid,
      );
      if (isShaderEffect) {
        operatorByEffectId.set(effect.guid, operator);
      }
    });
  });

  const orderedOperatorConfigs: OperatorConfig[] = [];
  const emittedOperatorIds = new Set<string>();

  shaderEffectsConfigs.forEach((effect) => {
    const owningOperator = operatorByEffectId.get(effect.guid);
    if (owningOperator) {
      if (!emittedOperatorIds.has(owningOperator.guid)) {
        orderedOperatorConfigs.push(owningOperator);
        emittedOperatorIds.add(owningOperator.guid);
      }
      return;
    }
    orderedOperatorConfigs.push(createDefaultOperator(effect));
  });

  v2OperatorConfigs.forEach((operator) => {
    if (!emittedOperatorIds.has(operator.guid)) {
      orderedOperatorConfigs.push(operator);
    }
  });

  return {
    operatorConfigs: orderedOperatorConfigs,
    includedFunctionConfigs,
    includedShaderEffects,
  };
};
