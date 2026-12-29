import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { PatchLogModal } from "./PatchLogModal";
import { IconSymbol } from "./ui/icon-symbol";

interface PlantLog {
  log_id: number;
  plant_id: number;
  log_date: string;
  body: string;
}

interface LogsViewProps {
  logs: PlantLog[];
  setLogs: React.Dispatch<React.SetStateAction<PlantLog[]>>;
}

interface LogRowProps {
  actions: React.ReactNode;
  children: React.ReactNode;
}

/** Phones: swipe to see the buttons. Browsers: the buttons are always there. */
function LogRow({ actions, children }: LogRowProps) {
  if (Platform.OS === "web") {
    return (
      <View style={styles.webRow}>
        <View style={styles.webRowText}>{children}</View>
        {actions}
      </View>
    );
  }
  return (
    <Swipeable renderRightActions={() => actions}>{children}</Swipeable>
  );
}

export default function LogsView({ logs, setLogs }: LogsViewProps) {
  const { palette } = useTheme();

  const [editingLog, setEditingLog] = useState<PlantLog | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  async function handleDelete(log_id: number) {
    setIsLoading(true);
    try {
      await api.delete(`/logs/${log_id}`);

      const updatedLogs = logs.filter(
        (currentLog) => currentLog.log_id !== log_id,
      );

      setLogs(updatedLogs);
    } catch (err) {
      console.log(err);
      alert("Hubo un error al eliminar la nota.");
    } finally {
      setIsLoading(false);
    }
  }

  const renderRightActions = (item: PlantLog) => {
    return (
      <View style={styles.actionContainer}>
        <Pressable
          onPress={() => {
            setEditingLog(item);
          }}
          style={[styles.button, { backgroundColor: "#294eab" }]}
        >
          <IconSymbol size={28} name="pencil" color="white" />
        </Pressable>

        <Pressable
          onPress={() => {
            handleDelete(item.log_id);
          }}
          style={[styles.button, { backgroundColor: "#a41b1b" }]}
        >
          <IconSymbol size={28} name="bin.xmark" color="white" />
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={palette.tint} />
        </View>) :
      (
      <FlatList<PlantLog>
        data={logs}
        numColumns={1}
        keyExtractor={(item) => item.log_id.toString()}
        renderItem={({ item }) => (
          <LogRow actions={renderRightActions(item)}>
            <View style={styles.log}>
              <Text
                style={[
                  {
                    color: palette.text2,
                    fontWeight: "bold",
                    marginBottom: "1%",
                  },
                ]}
              >
                {new Date(item.log_date).toLocaleDateString("en-GB")}
              </Text>

              <Text style={[{ color: palette.text2 }]}>{item.body}</Text>
            </View>
          </LogRow>
        )}
        ItemSeparatorComponent={() => <View style={[styles.separator, {backgroundColor: palette.tint2}]} />}
      />)}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editingLog !== null}
        onRequestClose={() => setEditingLog(null)}
      >
        {editingLog && (
          <PatchLogModal
            setModalVisible={(visible) => {
              if (!visible) setEditingLog(null);
            }}
            log={editingLog}
            logs={logs}
            setLogs={setLogs}
          />
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "95%",
    flex: 1,
    borderRadius: 8,
    marginTop: "2.5%",
  },
  log: {
    marginVertical: "3%",
    paddingVertical: "2%",
    paddingHorizontal: "3%",
  },
  webRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  webRowText: {
    flex: 1,
  },
  actionContainer: {
    flexDirection: "row",
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "3%",
    paddingVertical: "2%",
  },
  button: {
    borderRadius: 25,
    width: 60,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    margin: 5,
  },
  separator: {
    height: 1,
    width: "95%",
    backgroundColor: "gray",
    alignSelf: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  }
});
