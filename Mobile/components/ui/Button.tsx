import { Pressable, Text, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

type ButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`h-14 rounded-full items-center justify-center flex-row ${
        disabled ? "bg-gray-300" : "bg-[#005BBF]"
      }`}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <Text className="text-white text-lg font-semibold">
            {title}
          </Text>

          <MaterialIcons
            name="arrow-forward"
            color="white"
            size={22}
            style={{ marginLeft: 8 }}
          />
        </>
      )}
    </Pressable>
  );
}